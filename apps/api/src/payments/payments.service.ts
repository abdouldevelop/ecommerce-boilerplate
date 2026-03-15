import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payment, PaymentStatus, PaymentChannel, OrderStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { InitPaymentDto } from './dto/init-payment.dto';

export interface PaymentInitResponse {
  transactionRef: string;
  paymentUrl: string;
  amount: number;
  channel: PaymentChannel;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly processedCallbacks = new Set<string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async initPayment(
    userId: string,
    dto: InitPaymentDto,
  ): Promise<PaymentInitResponse> {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('This order does not belong to you');
    }

    // Check for existing successful payment
    if (order.payment?.status === PaymentStatus.SUCCESS) {
      throw new BadRequestException('This order has already been paid');
    }

    const transactionRef = `PAY-${uuidv4().slice(0, 8).toUpperCase()}`;

    // Delete existing pending payment if any
    if (order.payment) {
      await this.prisma.payment.delete({ where: { id: order.payment.id } });
    }

    // Create payment record
    await this.prisma.payment.create({
      data: {
        orderId: order.id,
        amount: order.totalAmount,
        channel: dto.channel,
        status: PaymentStatus.PENDING,
        transactionRef,
      },
    });

    // Build PaiementPro URL
    const merchantId = this.configService.get<string>('PAIEMENT_PRO_MERCHANT_ID', 'test');
    const apiUrl = this.configService.get<string>(
      'PAIEMENT_PRO_API_URL',
      'https://www.paiementpro.net/webservice/onlinepayment/init/initiate-payment.php',
    );
    const callbackUrl = this.configService.get<string>(
      'PAIEMENT_PRO_CALLBACK_URL',
      'http://localhost:3001/payments/callback',
    );
    const returnUrl = this.configService.get<string>(
      'PAIEMENT_PRO_RETURN_URL',
      'http://localhost:3000/paiement/resultat',
    );

    const channelMap: Record<PaymentChannel, string> = {
      CARD: 'CARD',
      ORANGE_MONEY: 'ORANGE_MONEY_CI',
      MTN_MONEY: 'MTN_MONEY_CI',
      WAVE: 'WAVE_CI',
      FLOOZ: 'FLOOZ_CI',
    };

    const paymentUrl = `${apiUrl}?merchantId=${merchantId}&amount=${order.totalAmount}&currency=XOF&transaction_ref=${transactionRef}&channel=${channelMap[dto.channel]}&callback_url=${encodeURIComponent(callbackUrl)}&return_url=${encodeURIComponent(returnUrl)}&description=Commande ${order.orderNumber}`;

    return {
      transactionRef,
      paymentUrl,
      amount: order.totalAmount,
      channel: dto.channel,
    };
  }

  async handleCallback(body: Record<string, string>): Promise<{ received: boolean }> {
    const { transaction_ref, status, amount } = body;

    if (!transaction_ref || !status) {
      throw new BadRequestException('Missing required fields');
    }

    // Anti-replay protection
    const callbackKey = `${transaction_ref}-${status}`;
    if (this.processedCallbacks.has(callbackKey)) {
      this.logger.warn(`Duplicate callback for ${callbackKey}`);
      return { received: true };
    }

    const payment = await this.prisma.payment.findUnique({
      where: { transactionRef: transaction_ref },
      include: { order: true },
    });

    if (!payment) {
      this.logger.warn(`Payment not found for ref: ${transaction_ref}`);
      throw new NotFoundException('Payment not found');
    }

    // Amount verification
    if (amount && parseInt(amount, 10) !== payment.amount) {
      this.logger.warn(
        `Amount mismatch for ${transaction_ref}: expected ${payment.amount}, got ${amount}`,
      );
      throw new BadRequestException('Amount mismatch');
    }

    // Update payment status
    const paymentStatus = status === 'SUCCESS' ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: paymentStatus,
          providerRef: body.provider_ref || null,
          paidAt: paymentStatus === PaymentStatus.SUCCESS ? new Date() : null,
          metadata: body as any,
        },
      });

      if (paymentStatus === PaymentStatus.SUCCESS) {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: OrderStatus.CONFIRMED },
        });
      }
    });

    this.processedCallbacks.add(callbackKey);

    // Cleanup old entries (keep last 1000)
    if (this.processedCallbacks.size > 1000) {
      const entries = Array.from(this.processedCallbacks);
      entries.slice(0, entries.length - 1000).forEach((e) =>
        this.processedCallbacks.delete(e),
      );
    }

    return { received: true };
  }

  async getPaymentStatus(transactionRef: string): Promise<Payment> {
    const payment = await this.prisma.payment.findUnique({
      where: { transactionRef },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async getPaymentByOrderId(orderId: string): Promise<Payment | null> {
    return this.prisma.payment.findUnique({
      where: { orderId },
    });
  }
}

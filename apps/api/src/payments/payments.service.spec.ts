import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PaymentStatus, PaymentChannel } from '@prisma/client';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: any;

  const mockOrder = {
    id: 'order-1',
    orderNumber: 'CMD-260315-0001',
    userId: 'user-1',
    totalAmount: 50000,
    payment: null,
  };

  const mockPayment = {
    id: 'pay-1',
    orderId: 'order-1',
    amount: 50000,
    channel: PaymentChannel.ORANGE_MONEY,
    status: PaymentStatus.PENDING,
    transactionRef: 'PAY-ABC12345',
    providerRef: null,
    paidAt: null,
    metadata: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    order: mockOrder,
  };

  beforeEach(async () => {
    prisma = {
      order: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      payment: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string, defaultVal: string) => defaultVal),
          },
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  describe('initPayment', () => {
    it('should initialize payment and return payment URL', async () => {
      prisma.order.findUnique.mockResolvedValue(mockOrder);
      prisma.payment.create.mockResolvedValue(mockPayment);

      const result = await service.initPayment('user-1', {
        orderId: 'order-1',
        channel: PaymentChannel.ORANGE_MONEY,
      });

      expect(result.transactionRef).toMatch(/^PAY-/);
      expect(result.paymentUrl).toContain('paiementpro');
      expect(result.amount).toBe(50000);
      expect(result.channel).toBe(PaymentChannel.ORANGE_MONEY);
    });

    it('should throw NotFoundException for nonexistent order', async () => {
      prisma.order.findUnique.mockResolvedValue(null);

      await expect(
        service.initPayment('user-1', {
          orderId: 'nonexistent',
          channel: PaymentChannel.CARD,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for other user order', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        userId: 'other-user',
      });

      await expect(
        service.initPayment('user-1', {
          orderId: 'order-1',
          channel: PaymentChannel.CARD,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for already paid order', async () => {
      prisma.order.findUnique.mockResolvedValue({
        ...mockOrder,
        payment: { status: PaymentStatus.SUCCESS },
      });

      await expect(
        service.initPayment('user-1', {
          orderId: 'order-1',
          channel: PaymentChannel.CARD,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getPaymentStatus', () => {
    it('should return payment status', async () => {
      prisma.payment.findUnique.mockResolvedValue(mockPayment);

      const result = await service.getPaymentStatus('PAY-ABC12345');
      expect(result.status).toBe(PaymentStatus.PENDING);
    });

    it('should throw NotFoundException', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      await expect(
        service.getPaymentStatus('nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('handleCallback', () => {
    it('should throw BadRequestException for missing fields', async () => {
      await expect(service.handleCallback({})).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});

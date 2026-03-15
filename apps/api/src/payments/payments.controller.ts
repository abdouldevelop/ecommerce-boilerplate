import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Payment } from '@prisma/client';
import { PaymentsService, PaymentInitResponse } from './payments.service';
import { InitPaymentDto } from './dto/init-payment.dto';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('init')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initialize a payment for an order' })
  async initPayment(
    @CurrentUser() user: JwtPayload,
    @Body() dto: InitPaymentDto,
  ): Promise<PaymentInitResponse> {
    return this.paymentsService.initPayment(user.sub, dto);
  }

  @Post('callback')
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Payment provider callback (server-to-server)' })
  async handleCallback(
    @Body() body: Record<string, string>,
  ): Promise<{ received: boolean }> {
    return this.paymentsService.handleCallback(body);
  }

  @Get('status/:transactionRef')
  @ApiOperation({ summary: 'Get payment status by transaction reference (public)' })
  async getStatus(
    @Param('transactionRef') transactionRef: string,
  ): Promise<Payment> {
    return this.paymentsService.getPaymentStatus(transactionRef);
  }
}

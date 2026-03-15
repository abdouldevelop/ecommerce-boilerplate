import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentChannel } from '@prisma/client';

export class InitPaymentDto {
  @ApiProperty()
  @IsString()
  orderId!: string;

  @ApiProperty({ enum: PaymentChannel })
  @IsEnum(PaymentChannel)
  channel!: PaymentChannel;
}

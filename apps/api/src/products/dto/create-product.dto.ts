import {
  IsString,
  IsInt,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsArray,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'Smartphone Galaxy S24' })
  @IsString()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ example: 'Latest Samsung smartphone' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 450000 })
  @IsInt()
  @Min(0)
  price!: number;

  @ApiProperty({ example: 550000, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  comparePrice?: number;

  @ApiProperty({ example: 25 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: ['/images/product.jpg'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiProperty({ enum: ProductStatus, required: false })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

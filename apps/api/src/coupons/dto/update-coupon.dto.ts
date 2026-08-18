import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean, IsDateString, MinLength, MaxLength, Min } from 'class-validator';
import { CouponType } from '@prisma/client';

export class UpdateCouponDto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @IsOptional()
  code?: string;

  @IsEnum(CouponType)
  @IsOptional()
  type?: CouponType;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  value?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  maxUses?: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  minAmount?: number;

  @IsDateString()
  @IsOptional()
  validUntil?: string;

  @IsString()
  @IsOptional()
  eventId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

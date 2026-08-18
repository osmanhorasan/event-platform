import { IsString, IsOptional, IsNumber, IsEnum, IsBoolean, IsDateString, MinLength, MaxLength, Min } from 'class-validator';
import { CouponType } from '@prisma/client';

export class CreateCouponDto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  code: string;

  @IsEnum(CouponType)
  type: CouponType;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  value: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  maxUses?: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  minAmount?: number;

  @IsDateString()
  validUntil: string;

  @IsString()
  @IsOptional()
  eventId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

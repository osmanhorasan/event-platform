import { IsString, IsOptional, IsNumber, IsBoolean, MinLength, MaxLength, Min } from 'class-validator';

export class UpdateTicketTypeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  price?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  minPerOrder?: number;

  @IsNumber()
  @Min(1)
  @IsOptional()
  maxPerOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

import { IsString, IsOptional, IsNumber, IsBoolean, MinLength, MaxLength, Min } from 'class-validator';

export class CreateTicketTypeDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @IsNumber()
  @Min(1)
  quantity: number;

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

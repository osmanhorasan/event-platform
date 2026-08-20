import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class RequestPayoutDto {
  @IsNumber()
  @Min(1)
  amount: number;

  @IsString()
  @IsOptional()
  note?: string;
}

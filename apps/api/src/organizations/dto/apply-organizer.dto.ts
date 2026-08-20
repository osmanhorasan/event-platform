import { IsOptional, IsString, MinLength } from 'class-validator';

export class ApplyOrganizerDto {
  @IsString()
  @MinLength(2)
  companyName: string;

  @IsString()
  @IsOptional()
  taxId?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  message?: string;
}

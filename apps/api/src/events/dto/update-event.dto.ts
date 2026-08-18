import { IsString, IsOptional, IsBoolean, IsNumber, MinLength, MaxLength, IsDateString, Min } from 'class-validator';

export class UpdateEventDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @IsOptional()
  title?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsDateString()
  @IsOptional()
  date?: string;

  @IsDateString()
  @IsOptional()
  dateEnd?: string;

  @IsDateString()
  @IsOptional()
  doorsOpen?: string;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  venueId?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsNumber()
  @Min(1)
  @IsOptional()
  maxPerOrder?: number;
}

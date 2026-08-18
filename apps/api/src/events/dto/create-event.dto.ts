import { IsString, IsOptional, IsBoolean, IsNumber, MinLength, MaxLength, IsDateString, IsEnum, Min } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  @IsString()
  @MinLength(3)
  @MaxLength(100)
  slug: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsDateString()
  date: string;

  @IsDateString()
  @IsOptional()
  dateEnd?: string;

  @IsDateString()
  @IsOptional()
  doorsOpen?: string;

  @IsString()
  categoryId: string;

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

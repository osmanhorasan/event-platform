import { IsString, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  slug: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  icon?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

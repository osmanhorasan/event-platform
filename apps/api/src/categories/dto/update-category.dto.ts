import { IsString, IsOptional, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class UpdateCategoryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @IsOptional()
  name?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  icon?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

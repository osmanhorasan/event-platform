import { IsString, MinLength, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsString()
  @MinLength(20)
  token!: string;
}

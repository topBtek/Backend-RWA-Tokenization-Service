import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { InvestorType, UserRole } from '../../../common/enums';

export class RegisterDto {
  @ApiProperty({ example: 'investor@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ minLength: 10 })
  @IsString()
  @MinLength(10)
  password!: string;

  @ApiProperty({ example: 'Alex Rivera' })
  @IsString()
  fullName!: string;

  @ApiProperty({ enum: UserRole, default: UserRole.INVESTOR, required: false })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiProperty({ enum: InvestorType, required: false })
  @IsEnum(InvestorType)
  @IsOptional()
  investorType?: InvestorType;

  @ApiProperty({ example: 'US', required: false })
  @IsString()
  @IsOptional()
  country?: string;
}

export class LoginDto {
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  password!: string;
}

export class RefreshDto {
  @ApiProperty()
  @IsString()
  refreshToken!: string;
}

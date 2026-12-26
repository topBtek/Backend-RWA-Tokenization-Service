import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { AccreditationStatus, InvestorType } from '../../../common/enums';

export class CreateInvestorDto {
  @ApiProperty()
  @IsString()
  userId!: string;

  @ApiProperty({ enum: InvestorType })
  @IsEnum(InvestorType)
  type!: InvestorType;

  @ApiProperty()
  @IsString()
  legalName!: string;

  @ApiProperty({ example: 'US' })
  @IsString()
  @Length(2, 2)
  country!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  taxId?: string;
}

export class UpdateInvestorDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  legalName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(2, 2)
  country?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiPropertyOptional({ enum: AccreditationStatus })
  @IsOptional()
  @IsEnum(AccreditationStatus)
  accreditationStatus?: AccreditationStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accreditationExpiresAt?: string;
}

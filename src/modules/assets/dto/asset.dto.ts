import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { AssetType } from '../../../common/enums';

export class CreateAssetDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'BLDG-001' })
  @IsString()
  @Matches(/^[A-Z0-9-]+$/)
  code!: string;

  @ApiProperty({ enum: AssetType })
  @IsEnum(AssetType)
  type!: AssetType;

  @ApiProperty()
  @IsString()
  description!: string;

  @ApiProperty({ example: 'US' })
  @IsString()
  @Length(2, 2)
  jurisdiction!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  custodian?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  legalEntity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  attributes?: Record<string, unknown>;
}

export class RecordValuationDto {
  @ApiProperty({ example: '12500000.00' })
  @IsString()
  nav!: string;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiProperty()
  @IsDateString()
  asOfDate!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  source?: string;
}

export class UpdateAssetDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  custodian?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Object)
  attributes?: Record<string, unknown>;
}

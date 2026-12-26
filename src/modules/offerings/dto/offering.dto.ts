import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { OfferingType, RestrictionType } from '../../../common/enums';

export class CreateOfferingDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsUUID()
  assetId!: string;

  @ApiProperty({ enum: OfferingType })
  @IsEnum(OfferingType)
  type!: OfferingType;

  @ApiProperty({ example: '5000000.00' })
  @IsString()
  targetRaise!: string;

  @ApiProperty({ example: '25000.00' })
  @IsString()
  minTicket!: string;

  @ApiProperty({ example: '500000.00' })
  @IsString()
  maxTicket!: string;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ default: 99 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxInvestors?: number;

  @ApiProperty()
  @IsDateString()
  opensAt!: string;

  @ApiProperty()
  @IsDateString()
  closesAt!: string;

  @ApiPropertyOptional({ default: 365 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  lockupDays?: number;

  @ApiPropertyOptional({ type: [String], example: ['US', 'SG'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  eligibleCountries?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  accreditedOnly?: boolean;
}

export class CreateOfferingRuleDto {
  @ApiProperty({ enum: RestrictionType })
  @IsEnum(RestrictionType)
  type!: RestrictionType;

  @ApiProperty({ type: 'object', additionalProperties: true })
  @IsObject()
  parameters!: Record<string, unknown>;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

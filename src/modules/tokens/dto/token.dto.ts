import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { TokenStandard } from '../../../common/enums';

export class CreateTokenClassDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'BLDG' })
  @IsString()
  symbol!: string;

  @ApiProperty()
  @IsUUID()
  offeringId!: string;

  @ApiProperty({ example: '1000000.00' })
  @IsString()
  maxSupply!: string;

  @ApiPropertyOptional({ default: 18 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(18)
  decimals?: number;

  @ApiPropertyOptional({ enum: TokenStandard })
  @IsOptional()
  @IsEnum(TokenStandard)
  standard?: TokenStandard;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  network?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contractAddress?: string;
}

export class MintDto {
  @ApiProperty()
  @IsUUID()
  investorId!: string;

  @ApiProperty()
  @IsUUID()
  subscriptionId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  quantity?: string;
}

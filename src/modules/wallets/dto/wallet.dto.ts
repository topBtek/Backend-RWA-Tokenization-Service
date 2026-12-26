import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { WalletType } from '../../../common/enums';

export class CreateWalletDto {
  @ApiProperty()
  @IsUUID()
  investorId!: string;

  @ApiProperty({ example: '0xabc...' })
  @IsString()
  address!: string;

  @ApiProperty({ example: 'ethereum-sepolia' })
  @IsString()
  network!: string;

  @ApiPropertyOptional({ enum: WalletType })
  @IsOptional()
  @IsEnum(WalletType)
  type?: WalletType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

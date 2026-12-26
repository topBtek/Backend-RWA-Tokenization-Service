import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateTransferDto {
  @ApiProperty()
  @IsUUID()
  tokenClassId!: string;

  @ApiProperty()
  @IsUUID()
  fromInvestorId!: string;

  @ApiProperty()
  @IsUUID()
  toInvestorId!: string;

  @ApiProperty({ example: '100.00' })
  @IsString()
  quantity!: string;
}

export class RejectTransferDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

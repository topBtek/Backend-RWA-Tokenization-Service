import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSubscriptionDto {
  @ApiProperty()
  @IsUUID()
  offeringId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  investorId?: string;

  @ApiProperty({ example: '50000.00' })
  @IsString()
  amount!: string;
}

export class RejectSubscriptionDto {
  @ApiProperty()
  @IsString()
  reason!: string;
}

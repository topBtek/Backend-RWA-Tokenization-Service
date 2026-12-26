import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Investor, InvestorWallet } from '../../database/entities';
import { CreateWalletDto } from './dto/wallet.dto';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(InvestorWallet) private readonly wallets: Repository<InvestorWallet>,
    @InjectRepository(Investor) private readonly investors: Repository<Investor>,
  ) {}

  async create(dto: CreateWalletDto) {
    const investor = await this.investors.findOne({ where: { id: dto.investorId } });
    if (!investor) {
      throw new NotFoundException('Investor not found');
    }
    if (dto.isPrimary) {
      await this.wallets.update({ investorId: dto.investorId }, { isPrimary: false });
    }
    return this.wallets.save(this.wallets.create({ ...dto, whitelisted: true }));
  }

  async listByInvestor(investorId: string) {
    return this.wallets.find({ where: { investorId }, order: { createdAt: 'DESC' } });
  }

  async setWhitelist(id: string, whitelisted: boolean) {
    const wallet = await this.wallets.findOne({ where: { id } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    wallet.whitelisted = whitelisted;
    return this.wallets.save(wallet);
  }
}

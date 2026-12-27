import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../src/database/data-source';
import { Asset, Investor, Offering, TokenClass, User } from '../src/database/entities';
import {
  AccreditationStatus,
  AssetStatus,
  AssetType,
  InvestorType,
  KycStatus,
  OfferingStatus,
  OfferingType,
  TokenStandard,
  UserRole,
  UserStatus,
} from '../src/common/enums';

async function upsertUser(
  email: string,
  password: string,
  role: UserRole,
  fullName: string,
) {
  const users = AppDataSource.getRepository(User);
  let user = await users.findOne({ where: { email } });
  const passwordHash = await bcrypt.hash(password, 12);
  if (!user) {
    user = await users.save(
      users.create({
        email,
        passwordHash,
        role,
        status: UserStatus.ACTIVE,
        fullName,
      }),
    );
  }
  return user;
}

async function seed() {
  await AppDataSource.initialize();

  const admin = await upsertUser(
    process.env.SEED_ADMIN_EMAIL ?? 'admin@rwa.local',
    process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMeAdmin!23',
    UserRole.ADMIN,
    'Platform Admin',
  );
  await upsertUser(
    process.env.SEED_COMPLIANCE_EMAIL ?? 'compliance@rwa.local',
    process.env.SEED_COMPLIANCE_PASSWORD ?? 'ChangeMeComp!23',
    UserRole.COMPLIANCE_OFFICER,
    'Compliance Officer',
  );
  const issuer = await upsertUser(
    process.env.SEED_ISSUER_EMAIL ?? 'issuer@rwa.local',
    process.env.SEED_ISSUER_PASSWORD ?? 'ChangeMeIssuer!23',
    UserRole.ISSUER,
    'Harbor Issuance Co',
  );

  const investors = AppDataSource.getRepository(Investor);
  const investorUser = await upsertUser(
    'investor@rwa.local',
    'ChangeMeInvestor!23',
    UserRole.INVESTOR,
    'Alex Rivera',
  );
  let investor = await investors.findOne({ where: { userId: investorUser.id } });
  if (!investor) {
    investor = await investors.save(
      investors.create({
        userId: investorUser.id,
        type: InvestorType.INDIVIDUAL,
        legalName: 'Alex Rivera',
        country: 'US',
        kycStatus: KycStatus.APPROVED,
        accreditationStatus: AccreditationStatus.ACCREDITED,
        accreditationExpiresAt: '2028-12-31',
      }),
    );
  }

  const assets = AppDataSource.getRepository(Asset);
  let asset = await assets.findOne({ where: { code: 'BLDG-001' } });
  if (!asset) {
    asset = await assets.save(
      assets.create({
        name: 'Harbor Tower — Floor 12',
        code: 'BLDG-001',
        type: AssetType.REAL_ESTATE,
        status: AssetStatus.APPROVED,
        description: 'Income-producing commercial floor in a Class A tower.',
        jurisdiction: 'US',
        custodian: 'Demo Custodian LLC',
        legalEntity: 'Harbor Tower SPV LLC',
        issuerId: issuer.id,
        nav: '12500000.00',
        navCurrency: 'USD',
      }),
    );
  }

  const offerings = AppDataSource.getRepository(Offering);
  let offering = await offerings.findOne({ where: { name: 'Harbor Tower Series A' } });
  if (!offering) {
    const now = new Date();
    offering = await offerings.save(
      offerings.create({
        name: 'Harbor Tower Series A',
        assetId: asset.id,
        type: OfferingType.REG_D_506C,
        status: OfferingStatus.OPEN,
        targetRaise: '5000000.00',
        amountRaised: '0',
        minTicket: '25000.00',
        maxTicket: '500000.00',
        currency: 'USD',
        maxInvestors: 99,
        opensAt: now,
        closesAt: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
        lockupDays: 365,
        eligibleCountries: ['US', 'SG', 'GB'],
        accreditedOnly: true,
      }),
    );
  }

  const tokens = AppDataSource.getRepository(TokenClass);
  const existingToken = await tokens.findOne({ where: { symbol: 'HBR12' } });
  if (!existingToken) {
    await tokens.save(
      tokens.create({
        name: 'Harbor Tower Token',
        symbol: 'HBR12',
        offeringId: offering.id,
        decimals: 18,
        standard: TokenStandard.ERC3643,
        maxSupply: '5000000.00',
        totalSupply: '0',
        network: process.env.CHAIN_NETWORK ?? 'ethereum-sepolia',
      }),
    );
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete', {
    admin: admin.email,
    issuer: issuer.email,
    investor: investorUser.email,
    asset: asset.code,
    offering: offering.name,
  });

  await AppDataSource.destroy();
}

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});

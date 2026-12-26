import { ConfigService } from '@nestjs/config';
import {
  AccreditationStatus,
  ComplianceDecision,
  InvestorType,
  KycStatus,
  OfferingStatus,
  OfferingType,
} from '../../common/enums';
import { Investor, Offering } from '../../database/entities';
import { ComplianceEngine } from './compliance.engine';

function investor(overrides: Partial<Investor> = {}): Investor {
  return {
    id: 'inv-1',
    type: InvestorType.INDIVIDUAL,
    legalName: 'Alex Rivera',
    country: 'US',
    kycStatus: KycStatus.APPROVED,
    accreditationStatus: AccreditationStatus.ACCREDITED,
    sanctionsHit: false,
    pepFlag: false,
    ...overrides,
  } as Investor;
}

function offering(overrides: Partial<Offering> = {}): Offering {
  const now = Date.now();
  return {
    id: 'off-1',
    status: OfferingStatus.OPEN,
    type: OfferingType.REG_D_506C,
    accreditedOnly: true,
    eligibleCountries: ['US', 'SG'],
    minTicket: '25000',
    maxTicket: '500000',
    maxInvestors: 99,
    investorCount: 0,
    opensAt: new Date(now - 1000),
    closesAt: new Date(now + 86_400_000),
    rules: [],
    ...overrides,
  } as Offering;
}

describe('ComplianceEngine', () => {
  const engine = new ComplianceEngine({
    get: (key: string) => {
      if (key === 'compliance.sanctionsScreeningEnabled') return true;
      if (key === 'compliance.transferAgentPaused') return false;
      return undefined;
    },
  } as ConfigService);

  it('passes an eligible accredited US investor', () => {
    const result = engine.evaluateSubscription(investor(), offering(), '50000');
    expect(result.decision).toBe(ComplianceDecision.PASS);
  });

  it('fails when KYC is not approved', () => {
    const result = engine.evaluateSubscription(
      investor({ kycStatus: KycStatus.PENDING }),
      offering(),
      '50000',
    );
    expect(result.decision).toBe(ComplianceDecision.FAIL);
    expect(result.results.some((item) => item.rule === 'kyc')).toBe(true);
  });

  it('fails a non-eligible jurisdiction', () => {
    const result = engine.evaluateSubscription(investor({ country: 'BR' }), offering(), '50000');
    expect(result.decision).toBe(ComplianceDecision.FAIL);
  });

  it('fails ticket sizes below the minimum', () => {
    const result = engine.evaluateSubscription(investor(), offering(), '1000');
    expect(result.decision).toBe(ComplianceDecision.FAIL);
  });
});

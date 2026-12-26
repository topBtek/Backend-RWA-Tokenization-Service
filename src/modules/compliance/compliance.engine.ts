import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AccreditationStatus,
  ComplianceDecision,
  KycStatus,
  OfferingStatus,
  RestrictionType,
} from '../../common/enums';
import { gte, lte } from '../../common/utils/money';
import { Investor, Offering, OfferingRule, TokenClass, TokenHolding } from '../../database/entities';

export interface RuleResult {
  rule: string;
  decision: ComplianceDecision;
  reason: string;
}

export interface Evaluation {
  decision: ComplianceDecision;
  results: RuleResult[];
}

@Injectable()
export class ComplianceEngine {
  constructor(private readonly config: ConfigService) {}

  evaluateSubscription(investor: Investor, offering: Offering, amount: string): Evaluation {
    const results: RuleResult[] = [];

    results.push(this.requireKyc(investor));
    results.push(this.requireNoSanctions(investor));

    if (offering.status !== OfferingStatus.OPEN) {
      results.push({
        rule: 'offering_open',
        decision: ComplianceDecision.FAIL,
        reason: `Offering is ${offering.status}`,
      });
    } else {
      results.push({
        rule: 'offering_open',
        decision: ComplianceDecision.PASS,
        reason: 'Offering is open',
      });
    }

    const now = Date.now();
    if (now < offering.opensAt.getTime() || now > offering.closesAt.getTime()) {
      results.push({
        rule: 'offering_window',
        decision: ComplianceDecision.FAIL,
        reason: 'Outside the offering window',
      });
    }

    if (offering.accreditedOnly) {
      results.push(this.requireAccredited(investor));
    }

    if (offering.eligibleCountries?.length) {
      const allowed = offering.eligibleCountries.includes(investor.country);
      results.push({
        rule: RestrictionType.JURISDICTION_ALLOW,
        decision: allowed ? ComplianceDecision.PASS : ComplianceDecision.FAIL,
        reason: allowed
          ? `Country ${investor.country} is eligible`
          : `Country ${investor.country} is not eligible`,
      });
    }

    if (!gte(amount, offering.minTicket) || !lte(amount, offering.maxTicket)) {
      results.push({
        rule: 'ticket_size',
        decision: ComplianceDecision.FAIL,
        reason: `Amount must be between ${offering.minTicket} and ${offering.maxTicket}`,
      });
    } else {
      results.push({
        rule: 'ticket_size',
        decision: ComplianceDecision.PASS,
        reason: 'Ticket size within bounds',
      });
    }

    if (offering.investorCount >= offering.maxInvestors) {
      results.push({
        rule: RestrictionType.MAX_INVESTORS,
        decision: ComplianceDecision.FAIL,
        reason: 'Investor cap reached',
      });
    }

    this.applyCustomRules(offering.rules ?? [], investor, amount, results);
    return this.summarize(results);
  }

  evaluateTransfer(input: {
    token: TokenClass;
    offering: Offering;
    from: Investor;
    to: Investor;
    fromHolding?: TokenHolding;
    quantity: string;
  }): Evaluation {
    const results: RuleResult[] = [];
    const paused =
      input.token.transfersPaused ||
      this.config.get<boolean>('compliance.transferAgentPaused') === true;

    if (paused) {
      results.push({
        rule: 'transfer_agent',
        decision: ComplianceDecision.FAIL,
        reason: 'Transfer agent is paused',
      });
    }

    results.push(this.requireKyc(input.from));
    results.push(this.requireKyc(input.to));
    results.push(this.requireNoSanctions(input.from));
    results.push(this.requireNoSanctions(input.to));

    if (input.fromHolding?.lockupUntil && input.fromHolding.lockupUntil > new Date()) {
      results.push({
        rule: RestrictionType.LOCKUP,
        decision: ComplianceDecision.FAIL,
        reason: `Lockup until ${input.fromHolding.lockupUntil.toISOString()}`,
      });
    } else {
      results.push({
        rule: RestrictionType.LOCKUP,
        decision: ComplianceDecision.PASS,
        reason: 'Lockup not in effect',
      });
    }

    if (input.offering.accreditedOnly) {
      results.push(this.requireAccredited(input.to));
    }

    if (input.offering.eligibleCountries?.length) {
      const allowed = input.offering.eligibleCountries.includes(input.to.country);
      results.push({
        rule: RestrictionType.JURISDICTION_ALLOW,
        decision: allowed ? ComplianceDecision.PASS : ComplianceDecision.FAIL,
        reason: allowed
          ? `Buyer country ${input.to.country} is eligible`
          : `Buyer country ${input.to.country} is not eligible`,
      });
    }

    this.applyCustomRules(input.offering.rules ?? [], input.to, input.quantity, results);
    return this.summarize(results);
  }

  private requireKyc(investor: Investor): RuleResult {
    const ok = investor.kycStatus === KycStatus.APPROVED;
    return {
      rule: 'kyc',
      decision: ok ? ComplianceDecision.PASS : ComplianceDecision.FAIL,
      reason: ok ? 'KYC approved' : `KYC status is ${investor.kycStatus}`,
    };
  }

  private requireAccredited(investor: Investor): RuleResult {
    const ok = investor.accreditationStatus === AccreditationStatus.ACCREDITED;
    const expired =
      investor.accreditationExpiresAt &&
      new Date(investor.accreditationExpiresAt).getTime() < Date.now();
    if (expired) {
      return {
        rule: RestrictionType.ACCREDITED_ONLY,
        decision: ComplianceDecision.FAIL,
        reason: 'Accreditation expired',
      };
    }
    return {
      rule: RestrictionType.ACCREDITED_ONLY,
      decision: ok ? ComplianceDecision.PASS : ComplianceDecision.FAIL,
      reason: ok ? 'Investor is accredited' : 'Investor is not accredited',
    };
  }

  private requireNoSanctions(investor: Investor): RuleResult {
    const screeningOn = this.config.get<boolean>('compliance.sanctionsScreeningEnabled') !== false;
    if (!screeningOn) {
      return {
        rule: RestrictionType.SANCTIONS_SCREENING,
        decision: ComplianceDecision.PASS,
        reason: 'Sanctions screening disabled',
      };
    }
    return {
      rule: RestrictionType.SANCTIONS_SCREENING,
      decision: investor.sanctionsHit ? ComplianceDecision.FAIL : ComplianceDecision.PASS,
      reason: investor.sanctionsHit ? 'Sanctions hit' : 'No sanctions hit',
    };
  }

  private applyCustomRules(
    rules: OfferingRule[],
    investor: Investor,
    amount: string,
    results: RuleResult[],
  ) {
    for (const rule of rules.filter((item) => item.enabled)) {
      if (rule.type === RestrictionType.JURISDICTION_DENY) {
        const denied = (rule.parameters.countries as string[] | undefined) ?? [];
        const hit = denied.includes(investor.country);
        results.push({
          rule: rule.type,
          decision: hit ? ComplianceDecision.FAIL : ComplianceDecision.PASS,
          reason: hit ? `Denied jurisdiction ${investor.country}` : 'Jurisdiction allowed',
        });
      }
      if (rule.type === RestrictionType.MIN_TICKET && typeof rule.parameters.min === 'string') {
        results.push({
          rule: rule.type,
          decision: gte(amount, rule.parameters.min)
            ? ComplianceDecision.PASS
            : ComplianceDecision.FAIL,
          reason: `Minimum ${rule.parameters.min}`,
        });
      }
    }
  }

  private summarize(results: RuleResult[]): Evaluation {
    const failed = results.some((item) => item.decision === ComplianceDecision.FAIL);
    const review = results.some((item) => item.decision === ComplianceDecision.MANUAL_REVIEW);
    return {
      decision: failed
        ? ComplianceDecision.FAIL
        : review
          ? ComplianceDecision.MANUAL_REVIEW
          : ComplianceDecision.PASS,
      results,
    };
  }
}

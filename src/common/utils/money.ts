import Decimal from 'decimal.js';

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_EVEN });

export function toDecimal(value: string | number | Decimal): Decimal {
  return new Decimal(value);
}

export function assertPositiveAmount(value: string, field = 'amount'): string {
  const amount = toDecimal(value);
  if (!amount.isFinite() || amount.lte(0)) {
    throw new Error(`${field} must be a positive decimal string`);
  }
  return amount.toFixed();
}

export function add(a: string, b: string): string {
  return toDecimal(a).plus(b).toFixed();
}

export function sub(a: string, b: string): string {
  return toDecimal(a).minus(b).toFixed();
}

export function gte(a: string, b: string): boolean {
  return toDecimal(a).gte(b);
}

export function lte(a: string, b: string): boolean {
  return toDecimal(a).lte(b);
}

export function gt(a: string, b: string): boolean {
  return toDecimal(a).gt(b);
}

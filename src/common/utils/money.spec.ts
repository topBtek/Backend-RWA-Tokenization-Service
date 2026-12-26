import { add, assertPositiveAmount, gte, lte, sub } from './money';

describe('money utils', () => {
  it('adds decimal strings without floating-point error', () => {
    expect(add('0.1', '0.2')).toBe('0.3');
  });

  it('subtracts and compares ticket sizes', () => {
    expect(sub('50000.00', '25000.00')).toBe('25000');
    expect(gte('25000', '25000.00')).toBe(true);
    expect(lte('24999.99', '25000')).toBe(true);
  });

  it('rejects non-positive amounts', () => {
    expect(() => assertPositiveAmount('0')).toThrow();
    expect(() => assertPositiveAmount('-1')).toThrow();
  });
});

export type RegionCode = 'US' | 'UK' | 'CA' | 'AU' | 'EU' | 'JP';

export interface RegionCurrency {
  code: RegionCode;
  currency: 'USD' | 'GBP' | 'CAD' | 'AUD' | 'EUR' | 'JPY';
  symbol: string;
  rateFromUsd: number;
}

export const REGIONS: Record<RegionCode, RegionCurrency> = {
  US: { code: 'US', currency: 'USD', symbol: '$', rateFromUsd: 1 },
  UK: { code: 'UK', currency: 'GBP', symbol: '£', rateFromUsd: 0.79 },
  CA: { code: 'CA', currency: 'CAD', symbol: 'CA$', rateFromUsd: 1.39 },
  AU: { code: 'AU', currency: 'AUD', symbol: 'A$', rateFromUsd: 1.54 },
  EU: { code: 'EU', currency: 'EUR', symbol: '€', rateFromUsd: 0.92 },
  JP: { code: 'JP', currency: 'JPY', symbol: '¥', rateFromUsd: 154 },
};

export const BULK_DISCOUNT_TIERS = [
  { minQty: 80, percent: 10 },
  { minQty: 60, percent: 9 },
  { minQty: 40, percent: 8 },
  { minQty: 30, percent: 7 },
  { minQty: 20, percent: 6 },
  { minQty: 2, percent: 5 },
] as const;

export function getBulkDiscountPercent(totalQty: number): number {
  for (const tier of BULK_DISCOUNT_TIERS) {
    if (totalQty >= tier.minQty) return tier.percent;
  }
  return 0;
}

export const DEFAULT_PROMO_CODES = [
  { code: 'SAVE10', percent: 10, label: '10% off your order' },
  { code: 'SCAN10', percent: 10, label: '10% off your order' },
  { code: 'WELCOME5', percent: 5, label: '5% welcome discount' },
  { code: 'BULK15', percent: 15, label: '15% bulk partner discount' },
  { code: 'CLOVER07', percent: 7, label: '7% Clover partner discount' },
] as const;

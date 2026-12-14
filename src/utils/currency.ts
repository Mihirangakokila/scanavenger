import { RegionCode } from '../types';

export interface CurrencyInfo {
  code: string;
  symbol: string;
  rate: number;
  decimals: number;
  locale: string;
}

export const REGION_CURRENCIES: Record<RegionCode, CurrencyInfo> = {
  US: { code: 'USD', symbol: '$', rate: 1, decimals: 2, locale: 'en-US' },
  AU: { code: 'AUD', symbol: 'A$', rate: 1.54, decimals: 2, locale: 'en-AU' },
  UK: { code: 'GBP', symbol: '£', rate: 0.79, decimals: 2, locale: 'en-GB' },
  EU: { code: 'EUR', symbol: '€', rate: 0.92, decimals: 2, locale: 'en-IE' },
  CA: { code: 'CAD', symbol: 'CA$', rate: 1.39, decimals: 2, locale: 'en-CA' },
  JP: { code: 'JPY', symbol: '¥', rate: 154, decimals: 0, locale: 'ja-JP' },
};

export function getCurrencyInfo(region: RegionCode): CurrencyInfo {
  return REGION_CURRENCIES[region] || REGION_CURRENCIES.US;
}

export function formatCurrency(
  usdAmount: number,
  region: RegionCode,
  decimalsOverride?: number
): string {
  const info = getCurrencyInfo(region);
  const decimals = decimalsOverride !== undefined ? decimalsOverride : info.decimals;
  const isNegative = usdAmount < 0;
  const converted = Math.abs(usdAmount) * info.rate;
  const formatted = converted.toLocaleString(info.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${isNegative ? '-' : ''}${info.symbol}${formatted}`;
}

export function convertUsdPriceText(text: string, region: RegionCode): string {
  return text.replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (_match, numStr: string) => {
    const num = parseFloat(numStr.replace(/,/g, ''));
    if (!Number.isFinite(num)) return _match;
    const hasCents = numStr.includes('.');
    const info = getCurrencyInfo(region);
    const decimals = info.decimals === 0 ? 0 : hasCents ? 2 : 0;
    return formatCurrency(num, region, decimals);
  });
}

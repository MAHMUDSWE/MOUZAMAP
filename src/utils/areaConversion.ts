export const SQFT_PER_DECIMAL = 435.6;
export const SQFT_PER_ACRE = 43560;
export const DECIMALS_PER_BIGHA = 33;

export function decimalToBigha(decimal: number): number {
  return decimal / DECIMALS_PER_BIGHA;
}

export function decimalToAcre(decimal: number): number {
  return (decimal * SQFT_PER_DECIMAL) / SQFT_PER_ACRE;
}

export function sqftToDecimal(sqft: number): number {
  return sqft / SQFT_PER_DECIMAL;
}

export function formatArea(value: number, decimals = 2): string {
  return value.toFixed(decimals);
}

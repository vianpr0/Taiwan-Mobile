export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 999;
export const QUANTITY_STEPS = [1, 2, 5, 10] as const;

export interface NormalizeQuantityOptions {
  min?: number;
  max?: number;
  fallback?: number;
}

const INTEGER_PATTERN = /^[+-]?\d+$/;

export function parseQuantityInput(rawValue: unknown): number | null {
  if (typeof rawValue === 'number') {
    return Number.isSafeInteger(rawValue) ? rawValue : null;
  }

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (!INTEGER_PATTERN.test(trimmed)) {
      return null;
    }

    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }

  return null;
}

export function normalizeQuantity(
  rawValue: unknown,
  options: NormalizeQuantityOptions = {},
): number {
  const min = options.min ?? MIN_QUANTITY;
  const max = options.max ?? MAX_QUANTITY;
  const fallback = options.fallback ?? min;

  const parsed = parseQuantityInput(rawValue);
  if (parsed === null) {
    return fallback;
  }

  if (parsed < min) {
    return min;
  }

  if (parsed > max) {
    return max;
  }

  return parsed;
}

export function normalizeStep(rawValue: unknown): number {
  return normalizeQuantity(rawValue, {
    min: 1,
    max: MAX_QUANTITY,
    fallback: 1,
  });
}

export function computeNextQuantity(
  currentQuantity: number,
  delta: unknown,
  max = MAX_QUANTITY,
): { nextQuantity: number; shouldConfirmRemove: boolean } {
  const safeCurrent = normalizeQuantity(currentQuantity, {
    min: MIN_QUANTITY,
    max,
    fallback: MIN_QUANTITY,
  });
  const parsedDelta = parseQuantityInput(delta);

  if (parsedDelta === null) {
    return { nextQuantity: safeCurrent, shouldConfirmRemove: false };
  }

  const candidate = safeCurrent + parsedDelta;

  if (candidate <= 0) {
    return { nextQuantity: 0, shouldConfirmRemove: true };
  }

  return {
    nextQuantity: Math.min(candidate, max),
    shouldConfirmRemove: false,
  };
}


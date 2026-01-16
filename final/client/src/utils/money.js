export const toNumber = (v, def = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
};

export const calcDiscountPrice = (price, discount) => {
  const p = toNumber(price, 0);
  const d = Math.min(100, Math.max(0, toNumber(discount, 0)));
  return Math.round((p * (100 - d)) / 100);
};

export const formatUAH = (value) => {
  const n = toNumber(value, 0);
  return new Intl.NumberFormat('uk-UA').format(n) + ' грн';
};

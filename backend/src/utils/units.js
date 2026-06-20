export const UNITS = ['pza', 'caja', 'kg'];

export const UNIT_LABELS = {
  pza: 'Unidad (pza)',
  caja: 'Caja',
  kg: 'Kilo (kg)',
};

export function isDecimalUnit(unit) {
  return unit === 'kg';
}

export function normalizeQuantity(value, unit) {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) return null;
  return isDecimalUnit(unit) ? Math.round(num * 1000) / 1000 : Math.round(num);
}

export function validateQuantity(value, unit, { allowZero = true } = {}) {
  const qty = normalizeQuantity(value, unit);
  if (qty === null) return 'Cantidad inválida';
  if (!allowZero && qty <= 0) return 'La cantidad debe ser mayor a 0';
  if (!isDecimalUnit(unit) && !Number.isInteger(qty)) {
    return 'Esta unidad solo admite cantidades enteras';
  }
  if (isDecimalUnit(unit) && qty > 0 && qty < 0.001) {
    return 'La cantidad mínima es 0.001 kg';
  }
  if (!isDecimalUnit(unit) && qty > 0 && qty < 1) {
    return 'La cantidad mínima es 1';
  }
  return null;
}

export function formatQuantity(value, unit) {
  const qty = Number(value);
  if (isDecimalUnit(unit)) {
    return `${qty.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} kg`;
  }
  if (unit === 'caja') {
    const n = Math.round(qty);
    return `${n} ${n === 1 ? 'caja' : 'cajas'}`;
  }
  const n = Math.round(qty);
  return `${n} ${n === 1 ? 'pza' : 'pzas'}`;
}

export function priceLabel(unit) {
  if (unit === 'kg') return 'Precio por kg (MXN)';
  if (unit === 'caja') return 'Precio por caja (MXN)';
  return 'Precio por unidad (MXN)';
}

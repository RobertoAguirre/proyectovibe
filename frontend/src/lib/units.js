export const UNITS = [
  { value: 'pza', label: 'Unidad (pza)', hint: 'Productos contados por pieza' },
  { value: 'caja', label: 'Caja', hint: 'Productos empacados en cajas' },
  { value: 'kg', label: 'Kilo (kg)', hint: 'Mercancía a granel por peso' },
];

export function isDecimalUnit(unit) {
  return unit === 'kg';
}

export function formatQuantity(value, unit, unitsPerBox) {
  const qty = Number(value);
  if (unit === 'kg') {
    return `${qty.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} kg`;
  }
  if (unit === 'caja') {
    const n = Math.round(qty);
    let text = `${n} ${n === 1 ? 'caja' : 'cajas'}`;
    if (unitsPerBox > 0) {
      const pieces = n * unitsPerBox;
      text += ` (${pieces} pzas)`;
    }
    return text;
  }
  const n = Math.round(qty);
  return `${n} ${n === 1 ? 'pza' : 'pzas'}`;
}

export function priceLabel(unit) {
  if (unit === 'kg') return 'Precio por kg (MXN)';
  if (unit === 'caja') return 'Precio por caja (MXN)';
  return 'Precio por unidad (MXN)';
}

export function quantityStep(unit) {
  return isDecimalUnit(unit) ? '0.001' : '1';
}

export function quantityMin(unit) {
  return isDecimalUnit(unit) ? '0' : '0';
}

export function movementMin(unit) {
  return isDecimalUnit(unit) ? '0.001' : '1';
}

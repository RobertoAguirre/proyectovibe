import * as XLSX from 'xlsx';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { UNITS, normalizeQuantity, validateQuantity } from '../utils/units.js';

const HEADERS = [
  'SKU',
  'Nombre',
  'Descripción',
  'Categoría',
  'Cantidad',
  'Precio',
  'Stock Mínimo',
  'Unidad',
  'Piezas por caja',
];

const HEADER_MAP = {
  sku: 'sku',
  nombre: 'name',
  descripcion: 'description',
  descripción: 'description',
  categoria: 'category',
  categoría: 'category',
  cantidad: 'quantity',
  precio: 'price',
  'stock minimo': 'minStock',
  'stock mínimo': 'minStock',
  unidad: 'unit',
  'piezas por caja': 'unitsPerBox',
};

function normalizeHeader(h) {
  return String(h ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

function parseUnit(value) {
  const v = String(value ?? 'pza')
    .trim()
    .toLowerCase();
  if (['kg', 'kilo', 'kilos', 'kilogramo'].includes(v)) return 'kg';
  if (['caja', 'cajas'].includes(v)) return 'caja';
  if (['pza', 'pzas', 'pieza', 'piezas', 'unidad', 'unidades'].includes(v)) return 'pza';
  return UNITS.includes(v) ? v : null;
}

function mapRow(raw) {
  const mapped = {};
  for (const [key, val] of Object.entries(raw)) {
    const field = HEADER_MAP[normalizeHeader(key)];
    if (field) mapped[field] = val;
  }
  return mapped;
}

export function parseWorkbook(buffer) {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

export async function importProducts(buffer) {
  const rawRows = parseWorkbook(buffer);
  const results = [];
  let created = 0;
  let updated = 0;
  let failed = 0;

  for (let i = 0; i < rawRows.length; i++) {
    const rowNum = i + 2;
    const mapped = mapRow(rawRows[i]);

    try {
      const sku = String(mapped.sku ?? '').trim().toUpperCase();
      const name = String(mapped.name ?? '').trim();
      const categoryName = String(mapped.category ?? '').trim();

      if (!sku || !name || !categoryName) {
        throw new Error('SKU, Nombre y Categoría son requeridos');
      }

      const unit = parseUnit(mapped.unit) ?? 'pza';
      if (!UNITS.includes(unit)) throw new Error('Unidad inválida');

      const quantity = normalizeQuantity(mapped.quantity ?? 0, unit);
      const minStock = normalizeQuantity(mapped.minStock ?? 5, unit);
      const price = Number(mapped.price);

      if (Number.isNaN(price) || price < 0) throw new Error('Precio inválido');

      const qtyErr = validateQuantity(quantity, unit);
      if (qtyErr) throw new Error(qtyErr);

      const minErr = validateQuantity(minStock, unit);
      if (minErr) throw new Error(minErr);

      let unitsPerBox = null;
      if (unit === 'caja' && mapped.unitsPerBox !== '' && mapped.unitsPerBox != null) {
        unitsPerBox = Number(mapped.unitsPerBox);
        if (!Number.isInteger(unitsPerBox) || unitsPerBox < 1) {
          throw new Error('Piezas por caja debe ser entero mayor a 0');
        }
      }

      let category = await Category.findOne({ name: categoryName });
      if (!category) {
        category = await Category.create({ name: categoryName });
      }

      const data = {
        name,
        sku,
        description: String(mapped.description ?? '').trim(),
        category: category._id,
        quantity,
        minStock,
        price,
        unit,
        unitsPerBox,
      };

      const existing = await Product.findOne({ sku });
      let product;
      let action;

      if (existing) {
        product = await Product.findByIdAndUpdate(existing._id, data, { new: true, runValidators: true });
        action = 'actualizado';
        updated++;
      } else {
        product = await Product.create(data);
        action = 'creado';
        created++;
      }

      await product.populate('category');

      results.push({
        row: rowNum,
        status: 'ok',
        action,
        sku: product.sku,
        name: product.name,
        category: product.category.name,
        quantity: product.quantity,
        price: product.price,
        unit: product.unit,
        minStock: product.minStock,
        unitsPerBox: product.unitsPerBox,
      });
    } catch (err) {
      failed++;
      results.push({
        row: rowNum,
        status: 'error',
        sku: String(mapped.sku ?? ''),
        name: String(mapped.name ?? ''),
        error: err.message,
      });
    }
  }

  return {
    summary: { total: rawRows.length, created, updated, failed, success: created + updated },
    rows: results,
  };
}

export async function exportProducts() {
  const products = await Product.find().populate('category').sort({ name: 1 });

  const data = products.map((p) => ({
    SKU: p.sku,
    Nombre: p.name,
    Descripción: p.description,
    Categoría: p.category?.name ?? '',
    Cantidad: p.quantity,
    Precio: p.price,
    'Stock Mínimo': p.minStock,
    Unidad: p.unit,
    'Piezas por caja': p.unitsPerBox ?? '',
  }));

  const ws = XLSX.utils.json_to_sheet(data, { header: HEADERS });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Inventario');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

export function createTemplate() {
  const ws = XLSX.utils.aoa_to_sheet([
    HEADERS,
    ['EJ-001', 'Producto ejemplo', 'Descripción opcional', 'General', 10, 99.5, 5, 'pza', ''],
    ['EJ-002', 'Arroz a granel', 'Por kilo', 'Alimentos', 25.5, 28, 10, 'kg', ''],
    ['EJ-003', 'Caja de refrescos', '24 piezas', 'Bebidas', 5, 350, 2, 'caja', 24],
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Plantilla');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

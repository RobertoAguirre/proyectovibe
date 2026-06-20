import { Router } from 'express';
import Product from '../models/Product.js';
import Movement from '../models/Movement.js';
import { normalizeQuantity, validateQuantity } from '../utils/units.js';

const router = Router();

function prepareProductBody(body) {
  const data = { ...body };
  const unit = data.unit ?? 'pza';

  for (const field of ['quantity', 'minStock', 'price']) {
    if (data[field] !== undefined) data[field] = Number(data[field]);
  }

  if (data.unitsPerBox !== undefined && data.unitsPerBox !== null && data.unitsPerBox !== '') {
    data.unitsPerBox = Number(data.unitsPerBox);
  } else {
    data.unitsPerBox = null;
  }

  const qtyError = validateQuantity(data.quantity ?? 0, unit);
  if (qtyError) throw Object.assign(new Error(qtyError), { status: 400 });

  const minError = validateQuantity(data.minStock ?? 0, unit);
  if (minError) throw Object.assign(new Error(minError), { status: 400 });

  data.quantity = normalizeQuantity(data.quantity ?? 0, unit);
  data.minStock = normalizeQuantity(data.minStock ?? 0, unit);

  if (unit === 'caja' && data.unitsPerBox !== null && (!Number.isInteger(data.unitsPerBox) || data.unitsPerBox < 1)) {
    throw Object.assign(new Error('Piezas por caja debe ser un entero mayor a 0'), { status: 400 });
  }

  return data;
}

router.get('/', async (req, res, next) => {
  try {
    const { search, category, lowStock } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) filter.category = category;

    let products = await Product.find(filter).populate('category').sort({ name: 1 });

    if (lowStock === 'true') {
      products = products.filter((p) => p.quantity <= p.minStock);
    }

    res.json(products);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const product = await Product.create(prepareProductBody(req.body));
    await product.populate('category');
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, prepareProductBody(req.body), {
      new: true,
      runValidators: true,
    }).populate('category');

    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
    await Movement.deleteMany({ product: req.params.id });
    res.json({ message: 'Producto eliminado' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/movements', async (req, res, next) => {
  try {
    const { type, quantity, reason } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });

    const qtyError = validateQuantity(quantity, product.unit, { allowZero: false });
    if (qtyError) return res.status(400).json({ error: qtyError });

    const normalizedQty = normalizeQuantity(quantity, product.unit);

    if (type === 'salida' && product.quantity < normalizedQty) {
      return res.status(400).json({ error: 'Stock insuficiente' });
    }

    product.quantity += type === 'entrada' ? normalizedQty : -normalizedQty;
    product.quantity = normalizeQuantity(product.quantity, product.unit);
    await product.save();

    const movement = await Movement.create({
      product: product._id,
      type,
      quantity: normalizedQty,
      reason,
    });

    await product.populate('category');
    res.status(201).json({ product, movement });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/movements', async (req, res, next) => {
  try {
    const movements = await Movement.find({ product: req.params.id }).sort({ createdAt: -1 });
    res.json(movements);
  } catch (err) {
    next(err);
  }
});

export default router;

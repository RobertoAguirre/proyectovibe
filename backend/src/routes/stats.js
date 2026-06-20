import { Router } from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Movement from '../models/Movement.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const [totalProducts, totalCategories, products, recentMovements] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Product.find(),
      Movement.find()
        .populate({ path: 'product', select: 'name sku unit unitsPerBox' })
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    const lowStockProducts = products.filter((p) => p.quantity <= p.minStock);
    const totalValue = products.reduce((sum, p) => sum + p.quantity * p.price, 0);
    const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);

    res.json({
      totalProducts,
      totalCategories,
      totalUnits,
      totalValue,
      lowStockCount: lowStockProducts.length,
      lowStockProducts: lowStockProducts.slice(0, 5),
      recentMovements,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

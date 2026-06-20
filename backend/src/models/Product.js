import mongoose from 'mongoose';
import { UNITS } from '../utils/units.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true, unique: true, uppercase: true },
    description: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    price: { type: Number, required: true, min: 0 },
    minStock: { type: Number, required: true, min: 0, default: 5 },
    unit: { type: String, enum: UNITS, default: 'pza' },
    unitsPerBox: { type: Number, min: 1, default: null },
  },
  { timestamps: true }
);

productSchema.pre('validate', function () {
  if (this.unit !== 'caja') this.unitsPerBox = null;
});

productSchema.virtual('lowStock').get(function () {
  return this.quantity <= this.minStock;
});

productSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Product', productSchema);

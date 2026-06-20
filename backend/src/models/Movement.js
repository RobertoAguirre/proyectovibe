import mongoose from 'mongoose';

const movementSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: { type: String, enum: ['entrada', 'salida'], required: true },
    quantity: { type: Number, required: true, min: 0.001 },
    reason: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Movement', movementSchema);

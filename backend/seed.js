import 'dotenv/config';
import mongoose from 'mongoose';
import Category from './src/models/Category.js';
import Product from './src/models/Product.js';

const categories = [
  { name: 'Electrónica', description: 'Dispositivos y accesorios' },
  { name: 'Oficina', description: 'Material de oficina' },
  { name: 'Alimentos', description: 'Productos comestibles' },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Conectado a MongoDB Atlas');

  await Product.deleteMany({});
  await Category.deleteMany({});

  const created = await Category.insertMany(categories);
  const [electronica, oficina, alimentos] = created;

  await Product.insertMany([
    {
      name: 'Laptop HP 15',
      sku: 'LAP-HP15',
      description: 'Laptop 15 pulgadas, 8GB RAM',
      category: electronica._id,
      quantity: 12,
      price: 8999,
      minStock: 3,
      unit: 'pza',
    },
    {
      name: 'Mouse inalámbrico',
      sku: 'MOU-WL01',
      description: 'Mouse ergonómico Bluetooth',
      category: electronica._id,
      quantity: 45,
      price: 299,
      minStock: 10,
      unit: 'pza',
    },
    {
      name: 'Resma carta (caja)',
      sku: 'PAP-CAJA',
      description: 'Caja con 10 resmas',
      category: oficina._id,
      quantity: 8,
      price: 750,
      minStock: 2,
      unit: 'caja',
      unitsPerBox: 10,
    },
    {
      name: 'Arroz a granel',
      sku: 'ARR-GRANEL',
      description: 'Arroz blanco por kilo',
      category: alimentos._id,
      quantity: 125.5,
      price: 28,
      minStock: 20,
      unit: 'kg',
    },
    {
      name: 'Café molido',
      sku: 'CAF-500',
      description: 'Café de Chiapas por kilo',
      category: alimentos._id,
      quantity: 3.75,
      price: 290,
      minStock: 2,
      unit: 'kg',
    },
  ]);

  console.log('Datos de ejemplo insertados');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

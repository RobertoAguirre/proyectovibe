import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { auth } from './middleware/auth.js';
import authRouter from './routes/auth.js';
import categoriesRouter from './routes/categories.js';
import productsRouter from './routes/products.js';
import statsRouter from './routes/stats.js';
import excelRouter from './routes/excel.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/categories', auth, categoriesRouter);
app.use('/api/products', auth, productsRouter);
app.use('/api/stats', auth, statsRouter);
app.use('/api/excel', auth, excelRouter);

app.use(errorHandler);

await connectDB();
app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);
});

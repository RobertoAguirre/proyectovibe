import { Router } from 'express';
import multer from 'multer';
import { importProducts, exportProducts, createTemplate } from '../services/excel.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /\.(xlsx|xls|csv)$/i.test(file.originalname);
    cb(ok ? null : new Error('Solo se permiten archivos .xlsx, .xls o .csv'), ok);
  },
});

router.post('/import', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo' });

    const result = await importProducts(req.file.buffer);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/export', async (_req, res, next) => {
  try {
    const buffer = await exportProducts();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="inventario.xlsx"');
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

router.get('/template', (_req, res, next) => {
  try {
    const buffer = createTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="plantilla_inventario.xlsx"');
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

export default router;

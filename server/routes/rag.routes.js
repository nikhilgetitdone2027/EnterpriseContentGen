import express from 'express';
import multer from 'multer';
import { uploadDocuments, searchDocuments } from '../controllers/rag.controller.js';
import fs from 'fs';

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const router = express.Router();
const upload = multer({ dest: uploadDir });

router.post('/upload', upload.single('file'), uploadDocuments);

router.post('/search', searchDocuments);

export default router;

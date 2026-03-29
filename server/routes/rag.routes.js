import express from 'express';
import multer from 'multer';
import { uploadDocuments, searchDocuments } from '../controllers/rag.controller.js';
import fs from 'fs';

// Ensure uploads directory exists
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const router = express.Router();
const upload = multer({ dest: uploadDir });

// Endpoint for uploading brand guidelines or compliance PDFs
router.post('/upload', upload.single('file'), uploadDocuments);

// Endpoint for direct semantic search (for testing RAG)
router.post('/search', searchDocuments);

export default router;

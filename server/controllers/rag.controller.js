
import fs from 'fs';
import { processPdfAndStore } from '../rag/ingestion.js';
import { queryPinecone } from '../services/pinecone.service.js';

export const uploadDocuments = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { type, enterpriseId } = req.body;

    if (!type || !enterpriseId) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Missing type or enterpriseId' });
    }

    await processPdfAndStore(req.file.path, type, enterpriseId);

    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

    res.json({ message: 'File processed successfully' });

  } catch (error) {
    console.error('Upload error:', error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ error: 'Failed to process document' });
  }
};

export const searchDocuments = async (req, res) => {
  try {
    const { query, enterpriseId, filterType, topK } = req.body;

    if (!query || !enterpriseId) {
      return res.status(400).json({ error: 'Missing query or enterpriseId' });
    }

    const results = await queryPinecone(
      query,
      enterpriseId,
      filterType,
      topK || 5
    );

    res.json({ results });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search documents' });
  }
};


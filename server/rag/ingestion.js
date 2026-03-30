
import fs from 'fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import {
  getPineconeClient,
  initializePineconeIndex,
  embedTexts
} from '../services/pinecone.service.js';

export const processPdfAndStore = async (filePath, type, enterpriseId) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const pdf = await getDocument({
      data: new Uint8Array(buffer)
    }).promise;

    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(i => i.str).join(' ') + '\n';
    }

    text = text.trim();
    if (!text) throw new Error('No text');

    console.log('Text length:', text.length);

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200
    });

    const docs = await splitter.createDocuments(
      [text],
      [{ type, enterpriseId }]
    );

    const validDocs = docs.filter(d => d.pageContent.trim().length > 0);

    console.log('Chunks:', validDocs.length);

    await initializePineconeIndex();

    const pc = getPineconeClient();
    const index = pc.Index(process.env.PINECONE_INDEX_NAME);

    const embeddings = await embedTexts(validDocs.map(d => d.pageContent));

    console.log('Embeddings:', embeddings.length);

    const vectors = validDocs.map((doc, i) => ({
      id: `doc-${Date.now()}-${i}`,
      values: embeddings[i],
      metadata: {
        text: doc.pageContent,
        type,
        enterpriseId
      }
    }));

    console.log('Vectors ready:', vectors.length);

    const result = await index.upsert({ records: vectors });

    console.log('Upsert success:', result);

    return vectors.length;

  } catch (err) {
    console.error('INGESTION ERROR:', err);
    throw err;
  }
};


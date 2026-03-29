import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { getEmbeddingsModel, getPineconeClient, initializePineconeIndex } from '../services/pinecone.service.js';

export const processPdfAndStore = async (filePath, documentType, enterpriseId) => {
  const dataBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const pdfData = await parser.getText();
  const text = pdfData.text;

  console.log('Extracted text length:', text?.length || 0);

  if (!text || text.trim().length === 0) {
    throw new Error('No text extracted from PDF');
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const docs = await splitter.createDocuments([text], [{
    type: documentType,
    enterpriseId: enterpriseId,
  }]);

  if (!docs || docs.length === 0) {
    throw new Error('No documents created from text');
  }

  await initializePineconeIndex();
  const pc = getPineconeClient();
  const indexName = process.env.PINECONE_INDEX_NAME || 'content-gen-index';
  const index = pc.Index(indexName);
  
  const embeddings = getEmbeddingsModel();

  try {
    console.log(`Generating embeddings for ${docs.length} chunks...`);
    
    // 1. Extract just the text strings from the documents
    const textsToEmbed = docs.map(doc => doc.pageContent);

    // 2. Batch embed all documents in one call (Much faster than a loop)
    const embeddingsArray = await embeddings.embedDocuments(textsToEmbed);

    // 3. Map embeddings back to Pinecone vector format
    const vectors = docs.map((doc, i) => ({
      id: `doc-${Date.now()}-${i}-${Math.random().toString(36).substring(7)}`,
      values: embeddingsArray[i],
      metadata: {
        ...doc.metadata,
        text: doc.pageContent // Optional: store text in metadata for easier retrieval
      }
    }));

    console.log('Upserting vectors to Pinecone...');
    
    // 4. Direct upsert
    await index.upsert(vectors);
    
    console.log('Successfully stored document in Pinecone.');
    return docs.length;

  } catch (error) {
    console.error('Processing error:', error);
    throw error;
  }
};
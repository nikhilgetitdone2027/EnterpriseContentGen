import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';

dotenv.config();

const deleteIndex = async () => {
  const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const indexName = process.env.PINECONE_INDEX_NAME || 'content-gen-index';
  
  try {
    console.log(`Deleting index: ${indexName}...`);
    await pc.deleteIndex(indexName);
    console.log(`✅ Index ${indexName} deleted successfully`);
    console.log('Next server restart will create a new 384-dimensional index');
  } catch (error) {
    console.error('Error deleting index:', error.message);
  }
};

deleteIndex();

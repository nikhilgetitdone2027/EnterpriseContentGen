import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { PineconeStore } from '@langchain/pinecone';

export const getPineconeClient = () => {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error('PINECONE_API_KEY is missing');
  }
  return new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });
};

export const getEmbeddingsModel = () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is missing');
    }
    return new GoogleGenerativeAIEmbeddings({
        apiKey: process.env.GEMINI_API_KEY,
        model: "textembedding-gecko-001",
    });
};

export const initializePineconeIndex = async () => {
    const pc = getPineconeClient();
    const indexName = process.env.PINECONE_INDEX_NAME || 'content-gen-index';
    
    try {
        const existingIndexes = await pc.listIndexes();
        const exists = existingIndexes.indexes?.some(i => i.name === indexName);
        if (!exists) {
            console.log(`Index ${indexName} does not exist. Creating...`);
            await pc.createIndex({
                name: indexName,
                dimension: 768, 
                metric: 'cosine',
                spec: { 
                    serverless: { 
                        cloud: 'aws', 
                        region: 'us-east-1' 
                    } 
                } 
            });
            console.log(`Index ${indexName} created.`);
        }
    } catch (e) {
        console.error("Could not verify or create index (Ensure PINECONE_API_KEY has correct permissions):", e.message);
    }
};

export const queryPinecone = async (queryText, enterpriseId, filterType, topK = 5) => {
    const pc = getPineconeClient();
    const indexName = process.env.PINECONE_INDEX_NAME || 'content-gen-index';
    const index = pc.Index(indexName);
    
    const embeddings = getEmbeddingsModel();
    const vectorStore = await PineconeStore.fromExistingIndex(
        embeddings,
        { pineconeIndex: index }
    );
    
    // Build metadata filter
    const filter = { enterpriseId };
    if (filterType) {
        filter.type = filterType;
    }

    const results = await vectorStore.similaritySearch(queryText, topK, filter);
    return results;
};

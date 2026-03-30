
import { Pinecone } from '@pinecone-database/pinecone';
import { Embeddings } from '@langchain/core/embeddings';
import { PineconeStore } from '@langchain/pinecone';
import { pipeline } from '@xenova/transformers';

let pc = null;
let embeddingPipeline = null;

export const getPineconeClient = () => {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error('Missing Pinecone API key');
  }

  if (!pc) {
    pc = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
  }

  return pc;
};

class XenovaEmbeddings extends Embeddings {
  async embedDocuments(docs) {
    return Promise.all(docs.map(d => this.embedQuery(d)));
  }

  async embedQuery(text) {
    const extractor = await initializeEmbeddingPipeline();
    const result = await extractor(text, {
      pooling: 'mean',
      normalize: true
    });

    return Array.from(result.data);
  }
}

export const getEmbeddingsModel = () => new XenovaEmbeddings();

export const initializeEmbeddingPipeline = async () => {
  if (embeddingPipeline) return embeddingPipeline;

  console.log('Loading Xenova model...');
  embeddingPipeline = await pipeline(
    'feature-extraction',
    'Xenova/all-MiniLM-L6-v2'
  );
  console.log('Xenova ready');

  return embeddingPipeline;
};

export const embedTexts = async (texts) => {
  const extractor = await initializeEmbeddingPipeline();

  const results = [];

  for (let i = 0; i < texts.length; i++) {
    const output = await extractor(texts[i], {
      pooling: 'mean',
      normalize: true
    });

    const vector = Array.from(output.data).map(Number);
    results.push(vector);
  }

  return results;
};

export const initializePineconeIndex = async () => {
  const pc = getPineconeClient();
  const indexName = process.env.PINECONE_INDEX_NAME || 'content-gen-index';

  const existing = await pc.listIndexes();
  const exists = existing.indexes?.some(i => i.name === indexName);

  if (!exists) {
    console.log('Creating index...');

    await pc.createIndex({
      name: indexName,
      dimension: 384,
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1'
        }
      }
    });
  }

  let ready = false;
  while (!ready) {
    const desc = await pc.describeIndex(indexName);
    ready = desc.status?.ready;

    if (!ready) {
      console.log('Waiting for index...');
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  console.log('Index ready');
};

export const queryPinecone = async (queryText, enterpriseId, type, topK = 5) => {
  const pc = getPineconeClient();
  const index = pc.Index(process.env.PINECONE_INDEX_NAME);

  const embeddings = getEmbeddingsModel();

  const vectorStore = await PineconeStore.fromExistingIndex(
    embeddings,
    { pineconeIndex: index }
  );

  const filter = { enterpriseId };
  if (type) {
    filter.type = type;
  }

  const results = await vectorStore.similaritySearch(
    queryText,
    topK,
    filter
  );

  return results;
};


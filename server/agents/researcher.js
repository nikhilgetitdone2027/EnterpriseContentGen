import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

export const researcherNode = async (state) => {
  const { topic, audience, platform, iterations } = state;
  
  console.log('--- RESEARCHER LOGIC RUNNING ---');

  // If we are iterating (looping back from failed review), we don't necessarily need to re-research,
  // but let's assume we maintain existing research for simplicity, or we can expand it.
  if (iterations > 0 && state.researchContext) {
      console.log('Using existing research from previous iteration.');
      return { ...state };
  }

  const llm = new ChatGoogleGenerativeAI({
      model: 'gemini-2.5-flash',
      temperature: 0.7,
      apiKey: process.env.GEMINI_API_KEY
  });

  const prompt = PromptTemplate.fromTemplate(`
    You are an expert Social Media Researcher. Provide 3-4 key insights and context points 
    about the following topic tailored for the given platform and audience.

    Topic: {topic}
    Platform: {platform}
    Audience: {audience}

    Output the insights straight away without any preamble. 
  `);

  const chain = prompt.pipe(llm).pipe(new StringOutputParser());
  
  const researchContext = await chain.invoke({
      topic,
      platform,
      audience: audience || 'General Audience'
  });

  return { researchContext };
};

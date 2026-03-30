import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { queryPinecone } from '../services/pinecone.service.js';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const drafterNode = async (state) => {
    const { enterpriseId, topic, platform, tone, audience, researchContext, reviewFeedback, iterations } = state;
    
    console.log(`--- DRAFTER LOGIC RUNNING (Iteration: ${iterations}) ---`);
    await delay(2000);
    
    let brandContext = '';
    let complianceContext = '';

    try {
        const brandDocs = await queryPinecone(topic, enterpriseId, 'guidelines', 3);
        brandContext = brandDocs.map(d => d.pageContent).join('\n---\n');

        const complianceDocs = await queryPinecone(topic, enterpriseId, 'compliance', 3);
        complianceContext = complianceDocs.map(d => d.pageContent).join('\n---\n');
    } catch (e) {
        console.warn('Could not retrieve context from Pinecone, proceeding without it.', e.message);
    }

    const llm = new ChatGoogleGenerativeAI({
        model: 'gemini-2.5-flash',
        temperature: 0.8,
        maxRetries: 1,
        apiKey: process.env.GEMINI_API_KEY
    });

    const promptTemplate = `
      You are an expert Social Media Content Drafter for an Enterprise.
      
      Your goal is to write a highly engaging post about "{topic}" for "{platform}".
      Target Audience: {audience}
      Desired Tone: {tone}

      Ensure it follows these Brand Guidelines strictly:
      <brand_guidelines>
      {brandContext}
      </brand_guidelines>

      Ensure it complies with these Compliance Rules:
      <compliance_rules>
      {complianceContext}
      </compliance_rules>
      
      Here is some initial research context to help inform your draft:
      <research>
      {researchContext}
      </research>
      
      {feedbackSection}

      Write the finalized draft below. Do not include any meta-text, just the post itself (with hashtags if appropriate for {platform}).
    `;

    const feedbackSection = reviewFeedback 
         ? `\nPREVIOUS DRAFT FEEDBACK (Fix these issues in your new draft):\n${reviewFeedback}\n` 
         : '';

    const prompt = PromptTemplate.fromTemplate(promptTemplate);
    const chain = prompt.pipe(llm).pipe(new StringOutputParser());

    const draft = await chain.invoke({
        topic,
        platform,
        audience: audience || 'General Audience',
        tone: tone || 'Professional',
        brandContext: brandContext || 'No specific brand guidelines found.',
        complianceContext: complianceContext || 'No specific compliance rules found.',
        researchContext: researchContext || 'No research available.',
        feedbackSection
    });
    
    const newIterations = iterations + 1;

    return { draft, iterations: newIterations };
};

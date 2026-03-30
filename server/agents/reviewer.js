import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { z } from 'zod';
import { queryPinecone } from '../services/pinecone.service.js';

const reviewOutputSchema = z.object({
    status: z.enum(["PASS", "FAIL"]).describe("Whether the draft passes all guidelines and rules."),
    feedback: z.string().describe("Detailed feedback if it fails, or empty if it passes. Explain exactly what is wrong according to brand/compliance rules."),
});

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const reviewerNode = async (state) => {
    const { enterpriseId, topic, platform, draft, tone, audience } = state;
    
    console.log(`--- REVIEWER LOGIC RUNNING ---`);
    await delay(2000);

    let brandContext = '';
    let complianceContext = '';

    try {
        const brandDocs = await queryPinecone(topic, enterpriseId, 'guidelines', 3);
        brandContext = brandDocs.map(d => d.pageContent).join('\n---\n');

        const complianceDocs = await queryPinecone(topic, enterpriseId, 'compliance', 3);
        complianceContext = complianceDocs.map(d => d.pageContent).join('\n---\n');
    } catch (e) {
        console.warn('Could not retrieve context from Pinecone for reviewer.', e.message);
    }

    const llm = new ChatGoogleGenerativeAI({
        model: 'gemini-2.5-flash',
        temperature: 0.1,
        maxRetries: 1,
        apiKey: process.env.GEMINI_API_KEY
    });

    const structuredLlm = llm.withStructuredOutput(reviewOutputSchema);

    const promptTemplate = `
        You are the Chief Reviewer for an Enterprise Social Media team.
        Your job is to review the drafted content and strictly evaluate it against 
        the provided Brand Guidelines and Compliance Rules.

        Drafted Content for {platform}:
        <draft>
        {draft}
        </draft>

        Target Audience: {audience}
        Desired Tone: {tone}

        Brand Guidelines:
        {brandContext}

        Compliance Rules:
        {complianceContext}

        Determine if the draft strictly follows the rules and matches the tone. 
        If it breaks ANY compliance rule, or ignores major guidelines, fail it and provide specific feedback for the drafter to fix. 
        If it is entirely good, pass it.
    `;

    const prompt = PromptTemplate.fromTemplate(promptTemplate);
    const chain = prompt.pipe(structuredLlm);

    const evaluation = await chain.invoke({
        platform,
        draft,
        audience: audience || 'General Audience',
        tone: tone || 'Professional',
        brandContext: brandContext || 'No specific brand guidelines.',
        complianceContext: complianceContext || 'No specific compliance rules.'
    });

    if (evaluation.status === 'PASS') {
        return { isApproved: true, reviewFeedback: '' };
    } else {
        return { isApproved: false, reviewFeedback: evaluation.feedback };
    }
};

export const reviewRouter = (state) => {
    const { isApproved, iterations } = state;
    
    console.log(`--- ROUTING: Approved=${isApproved}, Iterations=${iterations} ---`);

    if (isApproved) {
        return 'end';
    }
    
    if (iterations >= 3) {
        console.log('Max iterations reached, ending anyway.');
        return 'end';
    }

    return 'drafter';
};

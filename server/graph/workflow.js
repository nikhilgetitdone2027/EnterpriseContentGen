import { StateGraph, END } from '@langchain/langgraph';
import { ContentGenerationState } from './state.js';
import { researcherNode } from '../agents/researcher.js';
import { drafterNode } from '../agents/drafter.js';
import { reviewerNode, reviewRouter } from '../agents/reviewer.js';

export const createWorkflow = () => {
    const builder = new StateGraph(ContentGenerationState);

    // Nodes
    builder.addNode('researcher', researcherNode);
    builder.addNode('drafter', drafterNode);
    builder.addNode('reviewer', reviewerNode);

    // Edges
    builder.addEdge('__start__', 'researcher');
    builder.addEdge('researcher', 'drafter');
    builder.addEdge('drafter', 'reviewer');

    // Conditional Routing based on Reviewer evaluation
    builder.addConditionalEdges('reviewer', reviewRouter, {
        drafter: 'drafter', // if failed and still under iteration limit
        end: END           // if passed or limit hit
    });

    return builder.compile();
};

import { Annotation } from '@langchain/langgraph';

// Define the State graph schema for our LangGraph workflow
export const ContentGenerationState = Annotation.Root({
  enterpriseId: Annotation('The user or enterprise ID'),
  topic: Annotation('The core topic to write about'),
  platform: Annotation('The target platform (e.g., LinkedIn, Twitter)'),
  tone: Annotation('The desired tone of voice'),
  audience: Annotation('The intended audience'),
  researchContext: Annotation('Gathered context or insights about the topic'),
  draft: Annotation('The generated social media post or content'),
  reviewFeedback: Annotation('Feedback from the reviewer agent if the draft fails'),
  iterations: Annotation<Number>('Number of times we have drafted so far', {
      default: () => 0,
      reducer: (curr, next) => next, // default behavior overwrites, but we might increment it
  }),
  isApproved: Annotation<Boolean>('Whether the draft passed review', {
      default: () => false,
  })
});

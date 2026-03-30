import { Annotation } from '@langchain/langgraph';

export const ContentGenerationState = Annotation.Root({
  enterpriseId: Annotation('The user or enterprise ID'),
  topic: Annotation('The core topic to write about'),
  platform: Annotation('The target platform (e.g., LinkedIn, Twitter)'),
  tone: Annotation('The desired tone of voice'),
  audience: Annotation('The intended audience'),
  researchContext: Annotation('Gathered context or insights about the topic'),
  draft: Annotation('The generated social media post or content'),
  reviewFeedback: Annotation('Feedback from the reviewer agent if the draft fails'),
  iterations: Annotation({
      default: () => 0,
      reducer: (curr, next) => next !== undefined ? next : curr
  }),
  isApproved: Annotation({
      default: () => false,
      reducer: (curr, next) => next !== undefined ? next : curr
  })
});

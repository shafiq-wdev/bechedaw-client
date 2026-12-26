/** Client-side limit mirroring the backend validation (1–1000 chars). */
export const ASSISTANT_MESSAGE_MAX_LENGTH = 1000;

/** Suggested starter prompts shown before the first message. */
export const ASSISTANT_STARTER_PROMPTS: readonly string[] = [
  'I need a used iPhone under 30,000 BDT in Dhaka',
  'Show me a used laptop under 40,000 BDT',
  "What does 'like-new' condition mean?",
  'How do I buy safely on Bechedaw?',
];

export const ASSISTANT_DISCLAIMER =
  'Answers use real Bechedaw listings and may be imperfect. Check the listing page before buying.';

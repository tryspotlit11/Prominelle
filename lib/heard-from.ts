/* Answers to "How did you hear about us?" on our own sign-up form. Saved as
   heard_from in the Supabase user metadata, so no table was needed. Google
   sign-ups skip the form and are not asked. */
export const HEARD_FROM = [
  "ChatGPT",
  "Claude, Gemini or another AI app",
  "Google or Bing search",
  "LinkedIn or X",
  "Reddit or a community",
  "A friend or colleague",
  "Other",
] as const;

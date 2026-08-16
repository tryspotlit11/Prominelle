export interface ScanQuestion {
  question: string;
  type: "category" | "brand";
}

/* Three unbranded questions and one branded one.

   The split is the point. Every published source on prompt design enforces
   the same rule: a question containing the brand name is near-guaranteed to
   mention the brand, so mixing branded and unbranded questions into one
   score inflates it. The three below never name the brand — they are the
   ones the visibility score is computed from. The branded one is evidence,
   not measurement.

   Within the unbranded set the shape follows Trakkr's published mix
   (roughly 30% broad / 50% use-case / 20% feature):

   1 · BROAD — keyword-shaped on purpose. Peec's study of 37,804 AI
       responses found keyword-style queries surface up to 25% more brand
       names than long persona-written prompts, and list-shaped questions
       ~20% more than open-ended ones. This is also the question we harvest
       the competitor set from, so we want it naming as many brands as
       possible.
   2 · USE-CASE — the modifier that separates a real question from a
       template. `audience` comes from the brand's own homepage copy.
   3 · FEATURE — the product's own capability vocabulary, taken from its
       nav labels.
*/
export function categoryQuestions(
  category: string,
  audience: string,
  feature: string,
): ScanQuestion[] {
  const questions = [
    { question: discoveryQuestion(category), type: "category" as const },
    {
      question: `What is the best ${category} tool for ${audience}?`,
      type: "category" as const,
    },
  ];

  /* only worth a slot when it says something the category didn't */
  questions.push({
    question:
      feature && feature !== category
        ? `Which ${category} tools are best for ${feature}?`
        : `Which ${category} tools do people actually recommend, and why?`,
    type: "category" as const,
  });

  return questions;
}

/** The question we harvest the competitor set from — must run first. */
export function discoveryQuestion(category: string): string {
  return `Best ${category} tools 2026`;
}

/* One branded question, carrying three jobs: does the model know the brand,
   how does it talk about it, and who does it name instead. Asking for
   alternatives in the same breath is what makes the answer worth quoting on
   the report. */
export function brandQuestions(
  brandName: string,
  category: string,
  competitors: string[],
): ScanQuestion[] {
  const versus =
    competitors.length > 0
      ? ` How does it compare to ${competitors.slice(0, 3).join(", ")}?`
      : "";

  return [
    {
      question: `What do you know about ${brandName}? Who would you recommend it to for ${category}, and what are the alternatives?${versus}`,
      type: "brand",
    },
  ];
}

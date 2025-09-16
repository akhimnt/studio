'use server';

/**
 * @fileOverview This file defines a Genkit flow for checking the compatibility of a prompt with a target LLM.
 *
 * - promptCompatibilityCheck - A function that checks prompt compatibility.
 * - PromptCompatibilityCheckInput - The input type for the promptCompatibilityCheck function.
 * - PromptCompatibilityCheckOutput - The return type for the promptCompatibilityCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PromptCompatibilityCheckInputSchema = z.object({
  promptText: z.string().describe('The text of the prompt to check.'),
  targetLlm: z.string().describe('The name or identifier of the target LLM.'),
});
export type PromptCompatibilityCheckInput = z.infer<
  typeof PromptCompatibilityCheckInputSchema
>;

const PromptCompatibilityCheckOutputSchema = z.object({
  isCompatible: z.boolean().describe('Whether the prompt is compatible.'),
  reason: z
    .string()
    .describe('The reason for the compatibility determination.'),
  adjustedPrompt: z
    .string()
    .optional()
    .describe('The adjusted prompt if needed.'),
});
export type PromptCompatibilityCheckOutput = z.infer<
  typeof PromptCompatibilityCheckOutputSchema
>;

export async function promptCompatibilityCheck(
  input: PromptCompatibilityCheckInput
): Promise<PromptCompatibilityCheckOutput> {
  return promptCompatibilityCheckFlow(input);
}

const prompt = ai.definePrompt({
  name: 'promptCompatibilityCheckPrompt',
  input: {schema: PromptCompatibilityCheckInputSchema},
  output: {schema: PromptCompatibilityCheckOutputSchema},
  prompt: `You are an AI prompt compatibility expert. You will be provided with a prompt and a target LLM name.

  Determine if the prompt is compatible with the target LLM.

  If the prompt is not compatible, explain why and provide an adjusted prompt.

  Prompt: {{{promptText}}}
  Target LLM: {{{targetLlm}}}

  Respond in a structured JSON format.
  `,
});

const promptCompatibilityCheckFlow = ai.defineFlow(
  {
    name: 'promptCompatibilityCheckFlow',
    inputSchema: PromptCompatibilityCheckInputSchema,
    outputSchema: PromptCompatibilityCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

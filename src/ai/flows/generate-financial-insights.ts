'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating financial insights based on SIP calculation inputs.
 *
 * generateFinancialInsights - A function that takes SIP calculation inputs and returns AI-generated financial insights.
 * GenerateFinancialInsightsInput - The input type for the generateFinancialInsights function.
 * GenerateFinancialInsightsOutput - The return type for the generateFinancialInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFinancialInsightsInputSchema = z.object({
  monthlyInvestment: z.number().describe('The monthly investment amount.'),
  investmentPeriod: z.number().describe('The investment period in years.'),
  expectedAnnualReturns: z.number().describe('The expected annual returns as a percentage.'),
  adjustForInflation: z.boolean().describe('Whether to adjust for inflation or not.'),
});
export type GenerateFinancialInsightsInput = z.infer<typeof GenerateFinancialInsightsInputSchema>;

const GenerateFinancialInsightsOutputSchema = z.object({
  financialInsights: z.string().describe('AI-generated financial insights based on the SIP calculation inputs.'),
});
export type GenerateFinancialInsightsOutput = z.infer<typeof GenerateFinancialInsightsOutputSchema>;

export async function generateFinancialInsights(input: GenerateFinancialInsightsInput): Promise<GenerateFinancialInsightsOutput> {
  return generateFinancialInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialInsightsPrompt',
  input: {schema: GenerateFinancialInsightsInputSchema},
  output: {schema: GenerateFinancialInsightsOutputSchema},
  prompt: `You are a financial advisor providing insights based on SIP calculations.

  Based on the following SIP calculation inputs, generate financial insights to inform the user's investment decisions.

  Monthly Investment: {{monthlyInvestment}}
  Investment Period (years): {{investmentPeriod}}
  Expected Annual Returns (%): {{expectedAnnualReturns}}
  Adjust for Inflation: {{adjustForInflation}}

  Provide insights on the potential risks and rewards, diversification strategies, and long-term investment goals.
  Be concise and easy to understand.
  `,
});

const generateFinancialInsightsFlow = ai.defineFlow(
  {
    name: 'generateFinancialInsightsFlow',
    inputSchema: GenerateFinancialInsightsInputSchema,
    outputSchema: GenerateFinancialInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

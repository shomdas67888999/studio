'use server';

/**
 * @fileOverview Recommends friends based on existing contacts.
 *
 * - recommendFriends - A function that recommends friends based on common contacts.
 * - RecommendFriendsInput - The input type for the recommendFriends function.
 * - RecommendFriendsOutput - The return type for the recommendFriends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendFriendsInputSchema = z.object({
  userUid: z.string().describe('The UID of the user requesting friend recommendations.'),
  contacts: z
    .array(z.string())
    .describe('An array of UIDs representing the user\'s existing contacts.'),
});
export type RecommendFriendsInput = z.infer<typeof RecommendFriendsInputSchema>;

const RecommendFriendsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('An array of UIDs representing friend recommendations.'),
});
export type RecommendFriendsOutput = z.infer<typeof RecommendFriendsOutputSchema>;

export async function recommendFriends(input: RecommendFriendsInput): Promise<RecommendFriendsOutput> {
  return recommendFriendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendFriendsPrompt',
  input: {schema: RecommendFriendsInputSchema},
  output: {schema: RecommendFriendsOutputSchema},
  prompt: `You are a social networking expert. Given a user and their existing contacts, you will suggest new friends for them to connect with.

  User ID: {{{userUid}}}
  Contacts: {{#each contacts}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Recommend friends who are most likely to be relevant to the user, based on their existing connections. Return only the UIDs of the recommended friends.
  Ensure there are no duplicate recommendations.
  Ensure the user's existing contacts are not in the recommendations.
  Ensure the user's id is not in the recommendations.
  Limit results to a maximum of 5.

  Recommendations:`,
});

const recommendFriendsFlow = ai.defineFlow(
  {
    name: 'recommendFriendsFlow',
    inputSchema: RecommendFriendsInputSchema,
    outputSchema: RecommendFriendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

// Act It Out prompts. Paste ACT_IT_OUT_PROMPTS content here.
// Empty by default; the game guards against an empty array.

export type ActItOutPrompt = {
  id: string;
  label: string;
  nsfw?: boolean;
};

export const ACT_IT_OUT_PROMPTS: ActItOutPrompt[] = [];

export function filterActItOutPrompts(
  prompts: ActItOutPrompt[],
  allowNsfw: boolean,
): ActItOutPrompt[] {
  return prompts.filter((p) => !p.nsfw || allowNsfw);
}
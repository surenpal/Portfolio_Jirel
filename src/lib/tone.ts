/** Colour fields of the site. Each class sets a ground and matching text, line and button colours. */
export const tones = {
  blue: "tone-blue",
  yellow: "tone-yellow",
  pink: "tone-pink",
  sky: "tone-sky",
  coral: "tone-coral",
  night: "tone-night",
} as const;
export type Tone = keyof typeof tones;

const projectTones: Record<string, Tone> = {
  "watashi-no-nihongo": "yellow",
  "mela-shopping": "pink",
  skycast: "sky",
  portfolio: "blue",
};
const rotation: Tone[] = ["coral", "sky", "yellow", "pink"];

/** Every project keeps one colour across the site. New projects take one from the rotation by their name. */
export function projectTone(slug: string): Tone {
  const sum = [...slug].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return projectTones[slug] ?? rotation[sum % rotation.length] ?? "yellow";
}

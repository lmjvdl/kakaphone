/** Very pale plates of the home page (theme tokens), one hue after another. */
const TINTS = ["bg-tint-sky", "bg-tint-coral", "bg-tint-violet", "bg-tint-mint", "bg-tint-sun", "bg-tint-rose", "bg-tint-aqua", "bg-tint-lime", "bg-tint-lilac"] as const;

export const tintAt = (index: number): string => TINTS[index % TINTS.length] ?? TINTS[0];

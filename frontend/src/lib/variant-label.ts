/** How a chosen unit is named in one line: variety, color, or both ("iPhone 16 · Red"). Matches the backend's `variant_label`. */
export const variantLabel = (optionName: string, colorName: string): string => [optionName, colorName].filter(Boolean).join(" · ");

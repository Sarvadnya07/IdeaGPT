// Shared spacing scale tokens — unified across landing & dashboard surfaces
export const spacing = {
  "0": "0px",
  "0.5": "0.125rem",  // 2px
  "1": "0.25rem",     // 4px
  "1.5": "0.375rem",  // 6px
  "2": "0.5rem",      // 8px
  "2.25": "0.5625rem", // 9px
  "2.5": "0.625rem",  // 10px
  "2.75": "0.6875rem", // 11px
  "3": "0.75rem",     // 12px
  "3.5": "0.875rem",  // 14px
  "4": "1rem",        // 16px
  "5": "1.25rem",
  "6": "1.5rem",
  "7": "1.75rem",
  "8": "2rem",
  "9": "2.25rem",
  "10": "2.5rem",
  "11": "2.75rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
} as const;
export type Spacing = typeof spacing;

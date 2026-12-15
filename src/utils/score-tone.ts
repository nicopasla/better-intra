export type ScoreTone = "low" | "mid" | "high";

/** low <= 34%, mid <= 67%, otherwise high (2/4 is yellow, 3/4 is green). */
export const scoreTone = (ratio: number): ScoreTone =>
  ratio <= 0.34 ? "low" : ratio <= 0.67 ? "mid" : "high";

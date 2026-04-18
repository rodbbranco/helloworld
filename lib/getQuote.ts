import quotes from "./quotes.json";

export function getQuoteForDay(dayOfYear: number): string {
  // dayOfYear is 1-indexed (1-365), clamp for leap years
  const index = Math.max(0, Math.min(dayOfYear - 1, quotes.length - 1));
  return quotes[index];
}

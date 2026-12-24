export interface Quote {
  id: string; carrier: string; product: string; type: "term" | "whole";
  coverageCents: number; termYears: number | null; monthlyPremiumCents: number;
  annualFeeCents: number; rating: number; riders: string[];
  convertible: boolean; renewable: boolean; underwriting: string; expires: string;
  annualCostCents: number; costPerThousandCents: number;
  totalTermCostCents: number | null; coverageRatio: number; expiryDays: number;
  valueScore: number;
  scoreBreakdown: { costScore: number; coverageScore: number; ratingScore: number; featureScore: number };
  warnings: string[]; reasons: string[];
}
export interface QuoteList {
  asOf: string; targetCoverageCents: number; count: number; quotes: Quote[];
  highlights: { bestValueId: string; cheapestId: string; mostCoverageId: string };
  expiringSoon: string[];
}

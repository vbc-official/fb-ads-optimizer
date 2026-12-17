export type OdaxObjective =
  | "OUTCOME_AWARENESS"
  | "OUTCOME_TRAFFIC"
  | "OUTCOME_ENGAGEMENT"
  | "OUTCOME_LEADS"
  | "OUTCOME_APP_PROMOTION"
  | "OUTCOME_SALES";

export type OptimizationAction = "SCALE" | "HOLD" | "REFRESH_CREATIVE" | "KILL" | "LEARNING";

export interface AdSetInsight {
  adsetId: string;
  spend: number;
  revenue: number;
  conversions: number;
  ctr: number;
  frequency: number;
  targetRoas: number;
}

const ZERO_DECIMAL_CURRENCIES = new Set(["VND", "JPY", "KRW"]);

export function convertToMetaBudgetUnits(amount: number, currency: string): number {
  const code = currency.toUpperCase();
  const offset = ZERO_DECIMAL_CURRENCIES.has(code) ? 1 : 100;
  return Math.round(amount * offset);
}

export function classifyAdSet(insight: AdSetInsight): OptimizationAction {
  if (insight.conversions < 5 && insight.spend > 0) {
    const roas = insight.revenue / insight.spend;
    if (roas < insight.targetRoas * 0.5 && insight.frequency > 2.5) return "KILL";
    return "LEARNING";
  }
  if (insight.frequency >= 3.2 && insight.ctr < 0.01) return "REFRESH_CREATIVE";
  const roas = insight.spend > 0 ? insight.revenue / insight.spend : 0;
  if (roas >= insight.targetRoas * 1.2) return "SCALE";
  if (roas < insight.targetRoas * 0.65) return "KILL";
  return "HOLD";
}

if (process.argv[1] && process.argv[1].endsWith("fb_ads_engine.ts")) {
  console.log(
    JSON.stringify(
      {
        vnd500kApiUnits: convertToMetaBudgetUnits(500_000, "VND"),
        usd50ApiUnits: convertToMetaBudgetUnits(50, "USD"),
      },
      null,
      2
    )
  );
}

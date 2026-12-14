export interface AssistantResponse {
  intentId: string;
  intentCategory: string;
  intentDescription: string;
  matchedQuery: string;
  language: "English" | "Roman Urdu" | "Mixed";
  asOfTimestamp: string;
  plantScope: string;
  basis: string;
  summaryText: string;
  metrics?: { label: string; value: string; detail?: string; trend?: "up" | "down" | "neutral" }[];
  plantBreakdown?: any[];
  tableData?: Record<string, any>[];
  tableColumns?: { key: string; label: string; align?: "left" | "right" | "center" }[];
  chartData?: { name: string; [key: string]: any }[];
  chartType?: "line" | "bar" | "pie";
  explanation?: {
    metricName: string;
    formula: string;
    sapSourceTables: string[];
    calculationSteps: string[];
    parametersUsed: Record<string, string>;
  };
  suggestedAction?: {
    type: string;
    title: string;
    description: string;
    actionPayload: Record<string, any>;
  };
  quickChips: string[];
}


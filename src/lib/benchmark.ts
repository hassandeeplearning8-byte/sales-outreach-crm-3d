export interface BenchmarkResult {
  category: string;
  lowPrice: number;
  highPrice: number;
  avgPrice: number;
  sampleSize: number;
}

export function calculateBenchmarks(
  rates: number[]
): Omit<BenchmarkResult, "category"> {
  if (rates.length === 0) {
    return { lowPrice: 0, highPrice: 0, avgPrice: 0, sampleSize: 0 };
  }

  const sorted = [...rates].sort((a, b) => a - b);
  const avg = sorted.reduce((s, v) => s + v, 0) / sorted.length;

  const mean = avg;
  const variance =
    sorted.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / sorted.length;
  const stdDev = Math.sqrt(variance);

  // Low = mean - 1.5 stdDev (floor at min), High = mean + 1.5 stdDev
  const lowPrice = Math.max(sorted[0], mean - 1.5 * stdDev);
  const highPrice = Math.min(sorted[sorted.length - 1], mean + 1.5 * stdDev);

  return {
    lowPrice: Math.round(lowPrice * 100) / 100,
    highPrice: Math.round(highPrice * 100) / 100,
    avgPrice: Math.round(avg * 100) / 100,
    sampleSize: rates.length,
  };
}

export type AlertType = "HIGH" | "LOW" | "NORMAL";

export function checkBenchmark(
  rate: number,
  lowPrice: number,
  highPrice: number
): AlertType {
  if (rate > highPrice) return "HIGH";
  if (rate < lowPrice) return "LOW";
  return "NORMAL";
}

import Rate from "@/models/Rate";
import { connectDB } from "./db";

interface RateSource {
  source: string;
  pair: string;
  margin: number;
}

// Define all rate sources you support
const CRYPTO_SOURCES: RateSource[] = [
  { source: "Binance", pair: "USDT/KES", margin: 2 },
  { source: "Coinbase", pair: "USDT/KES", margin: 2 },
];

/**
 * Fetch USDT → USD
 */
async function fetchUsdtToUsd(source: string): Promise<number | null> {
  try {
    let url = "";

    if (source === "Binance") {
      url = "https://api.binance.com/api/v3/ticker/price?symbol=USDTUSD";
    } else if (source === "Coinbase") {
      url = "https://api.coinbase.com/v2/prices/USDT-USD/spot";
    }

    const resp = await fetch(url);
    const data = await resp.json();

    let price = 0;

    if (source === "Binance") price = parseFloat(data.price);
    else if (source === "Coinbase") price = parseFloat(data.data?.amount);

    if (isNaN(price)) throw new Error("Invalid USDT→USD price");
    return price;
  } catch (err) {
    console.error(`${source} — USDT→USD fetch error:`, err);
    return null;
  }
}

/**
 * Fetch USD → KES from a forex API
 */
async function fetchUsdToKes(): Promise<number | null> {
  try {
    const accessKey = process.env.FOREX_API_KEY;
    const url = `https://api.exchangeratesapi.io/latest?base=USD&symbols=KES&access_key=${accessKey}`;
    const resp = await fetch(url);
    const data = await resp.json();

    const rate = data.rates?.KES;
    if (!rate) throw new Error("KES rate missing");
    return rate;
  } catch (err) {
    console.error("USD→KES fetch error:", err);
    return null;
  }
}

/**
 * Fetch and store rates for all sources
 */
export async function fetchAndStoreRates() {
  await connectDB();

  const usdToKes = await fetchUsdToKes();
  if (usdToKes === null) return console.error("❌ Failed to fetch USD→KES");

  for (const src of CRYPTO_SOURCES) {
    const usdtToUsd = await fetchUsdtToUsd(src.source);
    if (usdtToUsd === null) {
      console.error(`❌ Skipped ${src.source} (no USDT→USD data)`);
      continue;
    }

    const rawRate = usdtToUsd * usdToKes;
    const effectiveRate = rawRate + src.margin;

    await Rate.findOneAndUpdate(
      { source: src.source, pair: src.pair },
      {
        rate: rawRate,
        margin: src.margin,
        effectiveRate,
        updatedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    console.log(
      `✅ ${src.source} updated — Rate: ${rawRate.toFixed(
        4
      )}, Effective: ${effectiveRate.toFixed(4)}`
    );
  }
}

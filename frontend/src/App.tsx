import { useEffect, useRef, useState } from "react";
import "./App.css";

type StockQuote = {
  symbol: string;
  currentPrice: number | null;
  change: number | null;
  percentChange: number | null;
  high: number | null;
  low: number | null;
  open: number | null;
  previousClose: number | null;
};

const stockNames: string[] = [
  "BINANCE:BTCUSDT",
  "QQQ",
  "AAPL",
  "MSFT",
  "GOOGL",
  "AMZN",
  "TSLA",
  "META",
  "NVDA",
];

function App() {
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentLoadingSymbol, setCurrentLoadingSymbol] = useState("");

  const hasLoaded = useRef(false);

  async function fetchStock(symbol: string): Promise<StockQuote> {
    const response = await fetch(
      `http://localhost:5000/api/stock/${encodeURIComponent(symbol)}`
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch ${symbol}`);
    }

    const data: StockQuote = await response.json();
    return data;
  }

  function sleep(milliseconds: number) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  function formatMoney(value: number | null) {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return `$${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function formatNumber(value: number | null) {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return value.toFixed(2);
  }

  function formatPercent(value: number | null) {
    if (value === null || value === undefined) {
      return "N/A";
    }

    return `${value.toFixed(2)}%`;
  }

  useEffect(() => {
    if (hasLoaded.current) {
      return;
    }

    hasLoaded.current = true;

    async function loadStocks() {
      setLoading(true);
      setError("");
      setStocks([]);

      const loadedStocks: StockQuote[] = [];

      for (let i = 0; i < stockNames.length; i++) {
        const stockName = stockNames[i];

        try {
          setCurrentLoadingSymbol(stockName);

          const stock = await fetchStock(stockName);

          loadedStocks.push(stock);
          setStocks([...loadedStocks]);
        } catch {
          console.error(`Could not load ${stockName}`);
        }

        await sleep(1500);
      }

      setCurrentLoadingSymbol("");

      if (loadedStocks.length === 0) {
        setError("Could not load any stock data. Make sure your backend is running.");
      }

      setLoading(false);
    }

    loadStocks();
  }, []);

  return (
    <main className="app">
      <section className="hero">
        <div>
          <p className="eyebrow">Market Dashboard</p>
          <h1>Stock Viewer</h1>
          <p className="subtitle">
            Track popular stocks, ETFs, and crypto prices in one clean dashboard.
          </p>
        </div>

        <div className="summary-card">
          <span className="summary-label">Loaded</span>
          <strong>{stocks.length}</strong>
          <span className="summary-small">of {stockNames.length} symbols</span>
        </div>
      </section>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading-box">
          <div>
            <strong>Loading stock data...</strong>
            <p>
              {currentLoadingSymbol
                ? `Currently loading ${currentLoadingSymbol}.`
                : "Starting requests."}
            </p>
          </div>

          <span className="loader"></span>
        </div>
      )}

      <section className="stock-grid">
        {stocks.map((stock) => {
          const isPositive = stock.change !== null && stock.change >= 0;
          const isNegative = stock.change !== null && stock.change < 0;

          return (
            <article className="stock-card" key={stock.symbol}>
              <div className="card-header">
                <div>
                  <h2>{stock.symbol}</h2>
                  <p>Live Quote</p>
                </div>

                <span
                  className={
                    isPositive
                      ? "badge positive"
                      : isNegative
                      ? "badge negative"
                      : "badge neutral"
                  }
                >
                  {isPositive ? "▲" : isNegative ? "▼" : "—"}{" "}
                  {formatPercent(stock.percentChange)}
                </span>
              </div>

              <div className="price-row">
                <span className="price">{formatMoney(stock.currentPrice)}</span>

                <span
                  className={
                    isPositive
                      ? "change positive-text"
                      : isNegative
                      ? "change negative-text"
                      : "change neutral-text"
                  }
                >
                  {stock.change !== null && stock.change > 0 ? "+" : ""}
                  {formatNumber(stock.change)}
                </span>
              </div>

              <div className="details-grid">
                <div>
                  <span>Open</span>
                  <strong>{formatMoney(stock.open)}</strong>
                </div>

                <div>
                  <span>High</span>
                  <strong>{formatMoney(stock.high)}</strong>
                </div>

                <div>
                  <span>Low</span>
                  <strong>{formatMoney(stock.low)}</strong>
                </div>

                <div>
                  <span>Previous Close</span>
                  <strong>{formatMoney(stock.previousClose)}</strong>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {!loading && stocks.length > 0 && (
        <p className="footer-text">Stock data loaded successfully.</p>
      )}
    </main>
  );
}

export default App;
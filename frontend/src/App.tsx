import { useEffect, useState } from "react";
import "./App.css";

type StockQuote = {
  symbol: string;
  currentPrice: number;
  change: number;
  percentChange: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
};

const stockNames: string[] = [
  "BTC-USD",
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

  async function fetchStock(symbol: string): Promise<StockQuote> {
    const response = await fetch(`http://localhost:5000/api/stock/${symbol}`);

    if (!response.ok) {
      throw new Error("Failed to fetch stock");
    }

    const data: StockQuote = await response.json();
    return data;
  }

  useEffect(() => {
    async function loadStocks() {
      try {
        const loadedStocks: StockQuote[] = [];

        for (let i = 0; i < stockNames.length; i++) {
          const stockName = stockNames[i];

          const stock = await fetchStock(stockName);
          loadedStocks.push(stock);

          await new Promise((resolve) => setTimeout(resolve, 1000));
        }

        setStocks(loadedStocks);
      } catch {
        setError("Could not load stock data.");
      }
    }

    loadStocks();
  }, []);

  return (
    <main style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Stock Viewer</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {stocks.map((stock) => (
        <section key={stock.symbol}>
          <h2>{stock.symbol}</h2>
          <p>Current Price: ${stock.currentPrice}</p>
          <p>Change: {stock.change}</p>
          <p>Percent Change: {stock.percentChange}%</p>
          <p>Open: ${stock.open}</p>
          <p>High: ${stock.high}</p>
          <p>Low: ${stock.low}</p>
          <p>Previous Close: ${stock.previousClose}</p>
        </section>
      ))}
    </main>
  );
}

export default App;
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY is not defined in environment variables.");
  process.exit(1);
}

app.get("/api/stock/:symbol", async (req, res) => {
  
    const symbol = req.params.symbol.toUpperCase();
  
    try {
        const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`Error fetching stock data: ${response.statusText}`);
        }

        const data = await response.json();
        
        res.json({
            symbol,
            currentPrice: data.c,
            change: data.d,
            percentChange: data.dp,
            high: data.h,
            low: data.l,
            open: data.o,
            previousClose: data.pc,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch stock data" });
    } 
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
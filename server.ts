import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // NBA Data Endpoints
  app.get("/api/nba/scores", async (req, res) => {
    try {
      const response = await axios.get("https://common.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json", {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Referer': 'https://www.nba.com/'
        },
        timeout: 5000 // Add timeout to prevent hanging
      });
      res.json(response.data);
    } catch (error) {
      // Log the error but don't crash with 500
      console.warn("NBA API Unavailable (ENOTFOUND or Timeout). Falling back to empty response.");
      res.json({ 
        meta: { time: new Date().toISOString() }, 
        scoreboard: { games: [] } 
      });
    }
  });

  app.get("/api/nba/stats/:gameId", async (req, res) => {
    const { gameId } = req.params;
    try {
      const response = await axios.get(`https://common.nba.com/static/json/liveData/boxscore/boxscore_${gameId}.json`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Referer': 'https://www.nba.com/'
        },
        timeout: 5000
      });
      res.json(response.data);
    } catch (error) {
       res.status(200).json({ error: "Boxscore unavailable", data: null });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

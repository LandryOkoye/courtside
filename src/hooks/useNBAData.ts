import { useState, useEffect } from 'react';
import axios from 'axios';
import { ScoreboardResponse, Game } from '../types';

const SIMULATED_GAMES: Game[] = [
  {
    gameId: "sim-1",
    gameCode: "20260418/LALBOS",
    gameStatus: 2,
    gameStatusText: "Live - Q3",
    period: 3,
    gameTimeUTC: new Date().toISOString(),
    isSimulated: true,
    homeTeam: {
      teamId: 1610612738,
      teamName: "Celtics",
      teamCity: "Boston",
      teamTricode: "BOS",
      wins: 62,
      losses: 16,
      score: 88,
      seed: 1
    },
    awayTeam: {
      teamId: 1610612747,
      teamName: "Lakers",
      teamCity: "Los Angeles",
      teamTricode: "LAL",
      wins: 45,
      losses: 35,
      score: 84,
      seed: 8
    }
  },
  {
    gameId: "sim-2",
    gameCode: "20260418/GSWPHX",
    gameStatus: 1,
    gameStatusText: "8:00 PM EST",
    period: 0,
    gameTimeUTC: new Date().toISOString(),
    isSimulated: true,
    homeTeam: {
      teamId: 1610612756,
      teamName: "Suns",
      teamCity: "Phoenix",
      teamTricode: "PHX",
      wins: 47,
      losses: 33,
      score: 0,
      seed: 6
    },
    awayTeam: {
      teamId: 1610612744,
      teamName: "Warriors",
      teamCity: "Golden State",
      teamTricode: "GSW",
      wins: 43,
      losses: 37,
      score: 0,
      seed: 10
    }
  }
];

export function useNBAData() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchScores = async () => {
    try {
      const response = await axios.get<ScoreboardResponse>('/api/nba/scores');
      const liveGames = response.data.scoreboard.games;
      
      if (liveGames.length === 0) {
        setGames(SIMULATED_GAMES);
      } else {
        setGames(liveGames);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching scores:', err);
      // Fallback to simulated data on error too
      setGames(SIMULATED_GAMES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
    const interval = setInterval(fetchScores, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return { games, loading, error, refresh: fetchScores };
}

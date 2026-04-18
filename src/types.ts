export interface Team {
  teamId: number;
  teamName: string;
  teamCity: string;
  teamTricode: string;
  wins: number;
  losses: number;
  score: number;
  seed: number | null;
}

export interface Game {
  gameId: string;
  gameCode: string;
  gameStatus: number;
  gameStatusText: string;
  period: number;
  gameTimeUTC: string;
  homeTeam: Team;
  awayTeam: Team;
  isSimulated?: boolean;
}

export interface ScoreboardResponse {
  meta: {
    version: number;
    request: string;
    time: string;
  };
  scoreboard: {
    gameDate: string;
    games: Game[];
  };
}

export interface Prediction {
  market: string;
  prediction: string;
  probability: number;
  analysis: string;
  keyFactors: string[];
}

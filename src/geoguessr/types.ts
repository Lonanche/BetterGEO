export interface Player {
  id: string;
  nick?: string;
  countryCode?: string;
  rating?: number;
  tier?: number;
  pin?: { url?: string };
}
interface TeamPlayer {
  playerId: string;
  rankedSystemRating?: number;
  tier?: number;
}
interface Team {
  players: TeamPlayer[];
}
interface DuelRound {
  roundNumber?: number;
  startTime?: string;
  endTime?: string;
}
export interface HistoryEntry {
  gameId: string;
  players: Player[];
  duel?: { winnerId?: string; gameMode?: string; teams?: Team[]; rounds?: DuelRound[] };
}
export interface GameHistory {
  entries: HistoryEntry[];
}
export type PageWindow = Window & typeof globalThis;

/** Public profile endpoint exposes a single suspension expiry, not an audit log. */
export interface UserModerationStatus {
  isBanned?: boolean;
  suspendedUntil?: string | null;
}

export interface RankedCountryStats {
  bestCountries: string[];
  worstCountries: string[];
}

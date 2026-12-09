import type { GameHistory } from './types';
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const optionalString = (value: unknown) => value == null || typeof value === 'string';
const optionalNumber = (value: unknown) =>
  value == null || (typeof value === 'number' && Number.isFinite(value));
function historyRound(value: unknown) {
  return record(value) && optionalString(value.startTime) && optionalString(value.endTime);
}
function historyTeam(value: unknown) {
  return (
    record(value) &&
    Array.isArray(value.players) &&
    value.players.every(
      (player) =>
        record(player) &&
        typeof player.playerId === 'string' &&
        optionalNumber(player.rankedSystemRating) &&
        optionalNumber(player.tier),
    )
  );
}
export function historyResponse(data: unknown): GameHistory {
  if (!record(data) || !Array.isArray(data.entries))
    throw new Error('Unexpected game history response.');
  const entries = data.entries.filter(
    (entry) =>
      record(entry) &&
      typeof entry.gameId === 'string' &&
      entry.gameId.length &&
      Array.isArray(entry.players) &&
      entry.players.every(
        (player) =>
          record(player) &&
          typeof player.id === 'string' &&
          optionalString(player.nick) &&
          optionalString(player.countryCode) &&
          optionalNumber(player.rating) &&
          optionalNumber(player.tier) &&
          (player.pin == null || (record(player.pin) && optionalString(player.pin.url))),
      ) &&
      (entry.duel == null ||
        (record(entry.duel) &&
          optionalString(entry.duel.gameMode) &&
          optionalString(entry.duel.winnerId) &&
          (entry.duel.teams == null ||
            (Array.isArray(entry.duel.teams) && entry.duel.teams.every(historyTeam))) &&
          (entry.duel.rounds == null ||
            (Array.isArray(entry.duel.rounds) && entry.duel.rounds.every(historyRound))))),
  );
  // Validate once at the API boundary, keeping malformed entries out of renderers.
  return { entries } as GameHistory;
}

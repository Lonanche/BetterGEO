import type { Duel } from './types';
function decodePanoId(panoId: string | undefined) {
  if (!panoId || panoId.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(panoId)) return panoId;
  let decoded = '';
  for (let i = 0; i < panoId.length; i += 2) {
    const code = parseInt(panoId.slice(i, i + 2), 16);
    if (code < 32 || code > 126) return panoId;
    decoded += String.fromCharCode(code);
  }
  return decoded;
}
/** Game-result payload expected by GeoGuessr's `/api/v4/game-results/duels/<id>` summary loader. */
export function summaryShape(game: Duel) {
  const options = game.options || {};
  // Exclude pre-generated locations for rounds which were never played.
  const rounds = game.rounds.filter(
    (round) =>
      round.startTime ||
      round.endTime ||
      game.teams.some((team) =>
        team.roundResults?.some((result) => result.roundNumber === round.roundNumber),
      ),
  );
  const mode =
    options.movementOptions?.forbidRotating || options.competitiveGameMode === 'NmpzDuels'
      ? 'NoMoveZoomPan'
      : options.movementOptions?.forbidMoving || options.competitiveGameMode === 'NoMoveDuels'
        ? 'NoMove'
        : 'Moving';
  return {
    gameId: game.gameId,
    context: game.context ?? null,
    finishedAt: Date.parse(rounds.at(-1)?.endTime ?? '') || undefined,
    options: {
      competitiveGameMode: options.competitiveGameMode,
      countAllGuesses: !!options.countAllGuesses,
      isRated: !!options.isRated,
      isTeamDuels: !!options.isTeamDuels,
      mapName: options.map?.name || 'Recovered duel',
      mapSlug: options.mapSlug || options.map?.slug,
      maxRoundTime: options.maxRoundTime ?? 0,
      mode,
      roundWinMultiplierIncrement: options.roundWinMultiplierIncrement || 0,
    },
    teams: game.teams.map((team) => ({
      id: team.id,
      name: team.name,
      players: team.players.map((player) => ({
        playerId: player.playerId,
        guesses: player.guesses || [],
      })),
      roundResults: team.roundResults || [],
    })),
    rounds: rounds.map((round) => {
      const pano = round.panorama;
      const lat = pano?.lat ?? round.lat;
      const lng = pano?.lng ?? round.lng;
      const panoId = typeof pano?.panoId === 'string' ? decodePanoId(pano.panoId) : undefined;
      return {
        roundNumber: round.roundNumber,
        isHealingRound: !!round.isHealingRound,
        multiplier: round.multiplier ?? round.damageMultiplier ?? 1,
        lat,
        lng,
        ...(panoId !== undefined && { panoId }),
        ...(typeof pano?.heading === 'number' && { heading: pano.heading }),
        ...(typeof pano?.pitch === 'number' && { pitch: pano.pitch }),
        ...(typeof pano?.zoom === 'number' && { zoom: pano.zoom }),
        panorama: { lat, lng, ...(panoId !== undefined && { panoId }) },
      };
    }),
  };
}

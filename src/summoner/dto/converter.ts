import { getProfileIconUrl } from 'src/lib/util/riot.util';
import { Summoner } from '../summoner.schema';
import { LeagueEntry } from '../league/summoner-league.schema';
import { Types } from 'mongoose';
import { LeagueHistory } from '../league-history/league-history.schema';

export const convertToSummonerDetailDTO = (
  summoner: Summoner,
  season: number,
) => {
  const { profileIconId, rankLeague, doubleUpLeague, turboLeague, ...rest } =
    summoner;

  return {
    ...rest,
    profileIconUrl: getProfileIconUrl(summoner.profileIconId),
    // rankLeague: rankLeague ?? null,
    doubleUpLeague: doubleUpLeague ?? null,
    turboLeague: turboLeague ?? null,
  };
};

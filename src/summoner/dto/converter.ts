import { getProfileIconUrl } from 'src/lib/util/riot.util';
import { Summoner } from '../summoner.schema';
import { LeagueEntry } from '../league/summoner-league.schema';
import { Types } from 'mongoose';

const convertToLeagueEntrySummaryDTO = (league: LeagueEntry | null) => {
  if (!league) return null;
  const { puuid, queueType, season, _id, ...rest } = league;
  return {
    ...rest,
  };
};

export const convertToSummonerDetailDTO = (
  summoner: Summoner,
  season: number,
) => {
  const { profileIconId, rankLeague, doubleUpLeague, turboLeague, ...rest } =
    summoner;

  return {
    ...rest,
    profileIconUrl: getProfileIconUrl(summoner.profileIconId),
    rankLeague: rankLeague ?? null,
    doubleUpLeague: doubleUpLeague ?? null,
    turboLeague: turboLeague ?? null,
  };
};

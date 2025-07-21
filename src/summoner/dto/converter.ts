import { getProfileIconUrl } from 'src/lib/util/riot.util';
import { Summoner } from '../summoner.schema';

export const convertToSummonerDetailDTO = (
  summoner: Summoner,
  season: number,
) => {
  const { profileIconId, ...rest } = summoner;

  return {
    ...rest,
    profileIconUrl: getProfileIconUrl(summoner.profileIconId),
  };
};

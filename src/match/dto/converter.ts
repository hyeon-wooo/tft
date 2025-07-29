import { convertToItemDTO } from 'src/item/dto/conveter';
import { Match } from '../match.schema';
import { MatchDTO } from './match.dto';

export const convertToMatchDTO = (match: Match): MatchDTO => {
  return {
    _id: match._id,
    queue: match.queueType,
    ts: match.ts,
    gameLength: match.gameLength,
    season: match.season,
    participants: match.participants.map((p) => ({
      ...p,
      units: p.units.map((u) => ({
        ...u,
        itemIds: u.itemIds.map((i) => i as string),
      })),
    })),
  };
};

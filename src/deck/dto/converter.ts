import {
  getDeckGradeByPlacementAvg,
  getDeckGradeByPlacementSum,
} from 'src/lib/util/deck.util';
import { EDeckGrade } from '../deck.enum';
import { Deck, DeckStats } from '../deck.schema';
import {
  DeckDetailDTO,
  DeckListItemDTO,
  DeckListItemStatDTO,
} from './deck.dto';
import { RiotTierPriority } from 'src/riot/riot.enum';

// 모든티어의 stat 중 특정 티어 이상의 stat만 더해서 반환
export const convertToDeckStat = (
  stats: DeckStats[],
  tierPriority: number,
): DeckListItemStatDTO => {
  const stat = stats.reduce(
    (acc, cur) => {
      if (cur.tierPriority < tierPriority) return acc;

      acc.placementSum += cur.placementSum;
      acc.top4Sum += cur.top4Sum;
      acc.top1Sum += cur.top1Sum;
      acc.pickSum += cur.pickSum;
      acc.games += cur.games;
      return acc;
    },
    {
      placementSum: 0,
      top4Sum: 0,
      top1Sum: 0,
      pickSum: 0,
      games: 0,
    },
  );

  if (stat.games === 0)
    return {
      placementAvg: 0,
      top4Rate: 0,
      top1Rate: 0,
      pickRate: 0,
    };

  return {
    placementAvg: stat.placementSum / stat.games,
    top4Rate: stat.top4Sum / stat.games,
    top1Rate: stat.top1Sum / stat.games,
    pickRate: stat.pickSum / stat.games,
  };
};

export const convertToDeckListItem = (
  deck: Deck,
  filter?: { tierPriority?: number },
): DeckListItemDTO => {
  const stat = convertToDeckStat(
    deck.stats,
    filter?.tierPriority ?? RiotTierPriority.DIAMOND,
  );
  const grade = getDeckGradeByPlacementAvg(stat.placementAvg);
  return {
    _id: deck._id.toString(),
    name: deck.name ?? '미지의 덱',
    grade,
    teamCode: deck.teamCode,
    stat,
    champions: deck.showingInfo.champions.map((c) => ({
      championId: c.championId,
      star: c.star,
      itemIds: c.itemIds,
    })),
    traits: deck.showingInfo.traits ?? [],
  };
};

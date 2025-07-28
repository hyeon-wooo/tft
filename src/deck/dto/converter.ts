import { Deck } from '../deck.schema';
import { DeckListItemDTO } from './deck.dto';

export const convertToDeckListItem = (deck: Deck): DeckListItemDTO => {
  return {
    _id: deck._id.toString(),
    name: deck.name,
    teamCode: deck.teamCode,
    stat: deck.stats[0],
    champions: deck.showingInfo.champions.map((c) => ({
      championId: c.championId,
      star: c.star,
      itemIds: c.itemIds,
    })),
    traits: deck.showingTraits.map((t) => ({
      traitId: t.traitId,
      count: t.count,
    })),
  };
};

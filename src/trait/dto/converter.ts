import { getTraitIconUrl } from 'src/lib/util/riot.util';
import { Trait } from '../trait.schema';
import { TraitDTO } from './trait.dto';

export const convertToTraitDTO = (trait: Trait): TraitDTO => {
  return {
    _id: trait._id.toString(),
    riotId: trait.riotId,
    name: trait.name,
    descriptions: trait.descriptions,
    effects: trait.effects,
    championIds: trait.championIds,
    url: trait.url,
    gameVersion: trait.gameVersion,
  };
};

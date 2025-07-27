import { getAugmentIconUrl } from 'src/lib/util/riot.util';
import { Augment } from '../augment.schema';
import { AugmentDTO } from './augment.dto';

export const convertToAugmentDTO = (augment: Augment): AugmentDTO => {
  return {
    _id: augment._id.toString(),
    riotId: augment.riotId,
    name: augment.name,
    description: augment.description,
    url: augment.url,
    color: augment.color,
    gameVersion: augment.gameVersion,
  };
};

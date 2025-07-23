import { getAugmentIconUrl } from 'src/lib/util/riot.util';
import { Augment } from '../augment.schema';
import { AugmentDTO } from './augment.dto';

export const convertToAugmentDTO = (augment: Augment): AugmentDTO => {
  return {
    _id: augment._id.toString(),
    riotId: augment.riotId,
    name: augment.name,
    description: augment.description,
    image: {
      url: getAugmentIconUrl(augment.imgPath, augment.ver),
      url256: null,
      url128: null,
      url64: null,
    },
    color: augment.color,
    ver: augment.ver,
  };
};

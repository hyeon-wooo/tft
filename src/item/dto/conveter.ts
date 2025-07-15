import { getItemIconUrl } from 'src/lib/util/riot.util';
import { Item } from '../item.schema';
import { ItemDTO } from './item.dto';

export const convertToItemDTO = (item: Item): ItemDTO => {
  return {
    ...item,
    image: {
      url: getItemIconUrl(item.originalImgPath),
      url256: null,
      url128: null,
      url64: null,
    },
    needItems: item.needItems?.map((i) => convertToItemDTO(i)) ?? null,
    descriptions: item.descriptions ?? null,
    effects: item.effects ?? null,
  };
};

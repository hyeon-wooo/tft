import { getItemIconUrl } from 'src/lib/util/riot.util';
import { Item } from '../item.schema';
import { ItemDTO } from './item.dto';

export const convertToItemDTO = (item: Item): ItemDTO => {
  return {
    _id: item._id.toString(),
    id: item.id,
    kind: item.kind,
    name: item.name,
    nameKo: item.nameKo,
    originalImgPath: item.originalImgPath,
    active: item.active,
    ver: item.ver,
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

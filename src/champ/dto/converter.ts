import { TraitDTO } from 'src/trait/dto/trait.dto';
import {
  ChampDetailDTO,
  ChampListItemDTO,
  ChampTraitSummaryDTO,
} from './champ.dto';
import { Champ } from '../champ.schema';
import { S3_OBJECT_BASE_URL } from 'src/lib/constant';
import { getTraitIconUrl } from 'src/lib/util/riot.util';
import { convertToItemDTO } from 'src/item/dto/conveter';
import { convertImageToImageUrlDTO } from 'src/image/dto/converter';
import { Trait } from 'src/trait/trait.schema';

/** TraitDTO -> ChampTraitSummaryDTO */
export const convertTraitToChampTraitSummary = (
  trait: Trait,
  lang?: 'ko',
): ChampTraitSummaryDTO => {
  return {
    _id: trait._id,
    name: lang === 'ko' ? trait.nameKo : trait.name,
    url: trait.url,
  };
};

/** Champ -> ChampListItemDTO */
export const convertToChampListItem = (
  champ: Champ,
  lang?: 'ko',
): ChampListItemDTO => {
  const { nameKo, originalImgPath, ...rest } = champ;
  return {
    ...rest,
    code: champ.code ?? '000',
    image: champ.image
      ? {
          url: `${S3_OBJECT_BASE_URL}/${champ.image.path}`,
          url256: champ.image.path256
            ? `${S3_OBJECT_BASE_URL}/${champ.image.path256}`
            : null,
          url128: champ.image.path128
            ? `${S3_OBJECT_BASE_URL}/${champ.image.path128}`
            : null,
          url64: champ.image.path64
            ? `${S3_OBJECT_BASE_URL}/${champ.image.path64}`
            : null,
        }
      : null,
    stat: champ.stat ?? null,
    skill: champ.skill
      ? {
          ...champ.skill,
          image: convertImageToImageUrlDTO(champ.skill.image),
        }
      : null,
    traits:
      champ.traits?.map((t) => convertTraitToChampTraitSummary(t, lang)) ??
      null,
  };
};

/** Champ -> ChampDetailDTO */
export const convertToChampDetail = (
  champ: Champ,
  options?: {
    lang?: 'ko';
    withRecommendItems?: boolean;
  },
): ChampDetailDTO => {
  return {
    ...champ,
    code: champ.code ?? '000',
    image: convertImageToImageUrlDTO(champ.image),
    stat: champ.stat ?? null,
    skill: champ.skill
      ? {
          ...champ.skill,
          image: convertImageToImageUrlDTO(champ.skill.image),
        }
      : null,
    traits:
      champ.traits?.map((t) =>
        convertTraitToChampTraitSummary(t, options?.lang ?? 'ko'),
      ) ?? null,
    recommendItems: options?.withRecommendItems
      ? (champ.recommendItems?.map((recomm) => ({
          items: recomm.items?.map((i) => convertToItemDTO(i)) ?? null,
          avgRank: recomm.avgRank,
          top4Rate: recomm.top4Rate,
          top1Rate: recomm.top1Rate,
          games: recomm.games,
        })) ?? [])
      : null,
  };
};

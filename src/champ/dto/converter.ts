import { TraitDTO } from 'src/trait/trait.dto';
import { ChampListItemDTO, ChampTraitSummaryDTO } from '../champ.dto';
import { Champ } from '../champ.schema';
import { S3_OBJECT_BASE_URL } from 'src/lib/constant';
import { getTraitIconUrl } from 'src/lib/util/riot.util';

/** TraitDTO -> ChampTraitSummaryDTO */
export const convertTraitToChampTraitSummary = (
  trait: TraitDTO,
  lang?: 'ko',
): ChampTraitSummaryDTO => {
  return {
    _id: trait._id,
    name: lang === 'ko' ? trait.nameKo : trait.name,
    url: getTraitIconUrl(trait.imgPath),
  };
};

/** Champ -> ChampListItemDTO */
export const convertToChampListItem = (
  champ: Champ,
  lang?: 'ko',
): ChampListItemDTO => {
  return {
    ...champ,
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
    skill: champ.skill ?? null,
    traits:
      champ.traits?.map((t) => convertTraitToChampTraitSummary(t, lang)) ??
      null,
  };
};

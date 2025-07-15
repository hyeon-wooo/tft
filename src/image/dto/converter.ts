import { S3_OBJECT_BASE_URL } from 'src/lib/constant';
import { Image } from '../image.schema';
import { ImageUrlDTO } from 'src/common/common.dto';

/** Image -> ImageUrlDTO */
export const convertImageToImageUrlDTO = (
  image?: Image | string | null,
): ImageUrlDTO | null => {
  if (!image || typeof image === 'string') return null;

  return {
    url: `${S3_OBJECT_BASE_URL}/${image.path}`,
    url256: image.path256 ? `${S3_OBJECT_BASE_URL}/${image.path256}` : null,
    url128: image.path128 ? `${S3_OBJECT_BASE_URL}/${image.path128}` : null,
    url64: image.path64 ? `${S3_OBJECT_BASE_URL}/${image.path64}` : null,
  };
};

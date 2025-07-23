import { CURRENT_TFT_VERSION, DDRAGON_BASE_URL } from '../constant';

/** 프로필 아이콘 조회
 * @param iconNumber 프로필 아이콘 번호
 * @param version TFT 버전
 * @returns 프로필 아이콘 URL
 */
export const getProfileIconUrl = (iconNumber: number, version?: string) => {
  return `${DDRAGON_BASE_URL}/cdn/${version || CURRENT_TFT_VERSION}/img/profileicon/${iconNumber}.png`;
};

/** 특성 아이콘 URL 조회
 * @param imgPath 특성 이미지 경로 (db.traits.imgPath)
 * @param version TFT 버전
 * @returns 특성 아이콘 URL
 */
export const getTraitIconUrl = (imgPath: string, version?: string) => {
  return `${DDRAGON_BASE_URL}/cdn/${version || CURRENT_TFT_VERSION}/img/tft-trait/${imgPath}`;
};

export const getTacticianIconUrl = (imgPath: string, version?: string) => {
  return `${DDRAGON_BASE_URL}/cdn/${version || CURRENT_TFT_VERSION}/img/tft-tactician/${imgPath}`;
};

export const getItemIconUrl = (imgPath: string, version?: string) => {
  return `${DDRAGON_BASE_URL}/cdn/${version || CURRENT_TFT_VERSION}/img/tft-item/${imgPath}`;
};

export const getAugmentIconUrl = (imgPath: string, version?: string) => {
  return `${DDRAGON_BASE_URL}/cdn/${version || CURRENT_TFT_VERSION}/img/tft-augment/${imgPath}`;
};

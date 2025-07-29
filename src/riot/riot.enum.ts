export enum ERiotRegion {
  ASIA = 'asia',
  AMERICA = 'americas',
  EUROPE = 'europe',
}
export enum ERiotPlatform {
  /** 브라질 */
  BR1 = 'br1',
  /** 유럽 북동부 */
  EUN1 = 'eun1',
  /** 유럽 서부 */
  EUW1 = 'euw1',
  /** 일본 */
  JP1 = 'jp1',
  /** 한국 */
  KR = 'kr',
  /** 라틴 아메리카 북부 */
  LA1 = 'la1',
  /** 라틴 아메리카 남부 */
  LA2 = 'la2',
  /** 북미 */
  NA1 = 'na1',
  /** 오세아니아 */
  OC1 = 'oc1',
  /** 터키 */
  TR1 = 'tr1',
  /** 러시아 */
  RU = 'ru',
  /** 필리핀 */
  PH2 = 'ph2',
  /** 싱가포르 */
  SG2 = 'sg2',
  /** 태국 */
  TH2 = 'th2',
  /** 타이완 */
  TW2 = 'tw2',
  /** 베트남 */
  VN2 = 'vn2',
}

/** 티어 종류 (all) */
export enum ERiotTier {
  IRON = 'IRON',
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
  EMERALD = 'EMERALD',
  DIAMOND = 'DIAMOND',
  MASTER = 'MASTER',
  GRANDMASTER = 'GRANDMASTER',
  CHALLENGER = 'CHALLENGER',
}
/** 티어별 가중치. 덱 필터 시 티어+ 필터를 위해 사용 */
export const RiotTierPriority: Record<ERiotTier, number> = {
  [ERiotTier.IRON]: 10,
  [ERiotTier.BRONZE]: 20,
  [ERiotTier.SILVER]: 30,
  [ERiotTier.GOLD]: 40,
  [ERiotTier.PLATINUM]: 50,
  [ERiotTier.EMERALD]: 60,
  [ERiotTier.DIAMOND]: 70,
  [ERiotTier.MASTER]: 80,
  [ERiotTier.GRANDMASTER]: 90,
  [ERiotTier.CHALLENGER]: 100,
};
/** 티어 종류 (그마챌) */
export enum ERiotTierTop {
  MASTER = 'MASTER',
  GRANDMASTER = 'GRANDMASTER',
  CHALLENGER = 'CHALLENGER',
}
/** 티어 종류 (그마챌 제외 나머지) */
export enum ERiotTierRest {
  IRON = 'IRON',
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
  EMERALD = 'EMERALD',
  DIAMOND = 'DIAMOND',
}

/** 초고속모드 티어 종류 */
export enum ERiotRankingTierTurbo {
  ORANGE = 'ORANGE',
  PURPLE = 'PURPLE',
  BLUE = 'BLUE',
  GREEN = 'GREEN',
  GRAY = 'GRAY',
}

/** 게임모드 종류 */
export enum ERiotQueueType {
  /** 일겜 */
  NORMAL = 'NORMAL_TFT',
  /** 랭겜 */
  TFT = 'RANKED_TFT',
  /** 더블 업 (실험실) */
  DOUBLE = 'RANKED_TFT_DOUBLE_UP',
  /** 초고속 모드 */
  TURBO = 'RANKED_TFT_TURBO',
}
/** 게임모드별 고유ID */
export enum ERiotQueueId {
  /** 일겜 */
  NORMAL = 1090,
  /** 랭겜 */
  TFT = 1100,
  /** 더블 업 (실험실) */
  DOUBLE = 1160,
  /** 초고속 모드 */
  TURBO = 1130,
}
export const ERiotQueueIdMap: Record<ERiotQueueId, ERiotQueueType> = {
  [ERiotQueueId.NORMAL]: ERiotQueueType.NORMAL,
  [ERiotQueueId.TFT]: ERiotQueueType.TFT,
  [ERiotQueueId.DOUBLE]: ERiotQueueType.DOUBLE,
  [ERiotQueueId.TURBO]: ERiotQueueType.TURBO,
};

/** 랭크 디비전 종류. 예: 실버1 티어의 1. */
export enum ERiotLeagueDivision {
  ONE = 'I',
  TWO = 'II',
  THREE = 'III',
  FOUR = 'IV',
}

/** @deprecated queue_id 있으니 안써도될듯 */
export enum ERiotGameType {
  /** 일겜, 랭겜 */
  STANDARD = 'standard',
  /** 더블업 */
  PAIR = 'pair',
  /** 튜토리얼 */
  TUTORIAL = 'tutorial',
  /** 실험적모드 */
  SANDBOX = 'sandbox',
}

import { ERiotGameType, ERiotQueueId } from '../riot.enum';

export class RiotMatchMetadataDTO {
  data_version: string;
  match_id: string;
  /** 참가자들 puuid */
  participants: string[];
}
/** 꼬마전설이 */
export class RiotMatchCompanionDTO {
  content_ID: string;
  /** 꼬마전설이ID. db.tactician에 path 매핑해놨으니 가져와서 이미지url 응답해주면됨. */
  item_ID: number;
  skin_ID: number;
  species: string;
}
/** 시너지 */
export class RiotMatchTraitDTO {
  /** 시너지ID (ddragon.trait.id). 예: TFT14_Bruiser */
  name: string;
  /** 해당 시너지를 가진 유닛 수 */
  num_units: number;
  /** 해당 시너지의 색깔을 구분하기 위한 정수값 */
  style: number;
  /** 해당 시너지의 활성화된 단계. 0=활성화안됨, 1,2,...단계 */
  tier_current: number;
  /** 해당 시너지의 활성가능한 최대 단계 */
  tier_total: number;
}
/** 유닛 */
export class RiotMatchUnitDTO {
  /** 유닛ID. 예: TFT14_Sylas */
  character_id: string;
  /** 해당 유닛에 장착된 아이템ID 배열 */
  itemNames: string[];
  /** @deprecated 문서에만 있고 실제 응답데이터에는 없음 */
  chosen: string;
  /** @deprecated 응답데이터에 필드는 있지만 항상 빈문자열. */
  name: string;
  /** 유닛 희귀도 (코스트와 무관). 0=은색, 1=초록, 2=파랑, 4=보라, 6=노랑  */
  rarity: number;
  /** 몇성인지. 1~3. */
  tier: number;
}

export class RiotMatchParticipantDTO {
  /** 꼬마전설이 */
  companion: RiotMatchCompanionDTO;
  /** 탈락 시 남은 골드 */
  gold_left: number;
  /** 마지막 라운드 (예: 1-1: 1, 1-2: 2, 1-3: 3, 1-4: 4, 2-1: 5, ...) */
  last_round: number;
  /** 탈라 시 레벨 */
  level: number;
  /** 미션 정보 */
  missions: {
    [key: string]: number;
  };
  /** 최종 순위 */
  placement: number;
  /** 탈락시킨 유저 수 */
  players_eliminated: number;
  /** 유저 고유ID */
  puuid: string;
  /** 유저 닉네임 */
  riotIdGameName: string;
  /** 유저 태그 */
  riotIdTagline: string;
  /** 탈락 시간 (초) */
  time_eliminated: number;
  /** 딜량 */
  total_damage_to_players: number;
  /** 특성(시너지). 소속 유닛이 하나라도 있는 특성들. 따라서 활성화되지 않은 특성도 있을 수 있음. */
  traits: RiotMatchTraitDTO[];
  /** 출전한 유닛들 */
  units: RiotMatchUnitDTO[];
  /** 순방 여부 */
  win: boolean;
}

export class RiotMatchInfoDTO {
  endOfGameResult: string; // GameComplete
  /**  게임생성일시 timestamp: milliseconds */
  gameCreation: number;
  /** @deprecated 라이엇 내부에서 사용하는 듯함. 쓰는 일이 없음. */
  gameId: number;
  /** 게임시작일시 timestamp: milliseconds */
  game_datetime: number;
  /** 게임진행한 시간 (초) */
  game_length: number;
  game_version: string;
  mapId: number;
  /** 게임모드 */
  queue_id: ERiotQueueId;
  /** 게임모드를 나누는 또다른 문자열. queue_id 있으니 안써도될듯. */
  tft_game_type: ERiotGameType;
  /** 세트(시즌) 코드 */
  tft_set_core_name: string;
  /** 세트(시즌) 번호 */
  tft_set_number: number;
  /** 참가자들 정보 */
  participants: RiotMatchParticipantDTO[];
}
export class RiotMatchDTO {
  metadata: RiotMatchMetadataDTO;
  info: RiotMatchInfoDTO;
}

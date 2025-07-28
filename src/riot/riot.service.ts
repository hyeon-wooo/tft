import { Injectable } from '@nestjs/common';
import {
  ERiotLeagueDivision,
  ERiotPlatform,
  ERiotQueueType,
  ERiotRegion,
  ERiotTier,
  ERiotTierRest,
  ERiotTierTop,
} from './riot.enum';
import {
  RiotLeagueEntryDTO,
  RiotLeagueItemDTO,
  RiotLeagueListDTO,
  RiotTopRatedLadderEntryDTO,
} from './dtos/riot.league.dto';
import { RiotClientService } from './riot-client.service';
import { SettingService } from 'src/setting/setting.service';
import { RiotMatchDTO } from './dtos/riot.match.dto';
import { RiotSummonerDTO } from './dtos/riot.summoner.dto';
import {
  RiotDdragonAugmentDTO,
  RiotDdragonChampDTO,
  RiotDdragonItemDTO,
  RiotDdragonTacticianDTO,
  RiotDdragonTraitDTO,
} from './dtos/riot.ddragon.dto';

@Injectable()
export class RiotService {
  private baseUrl: Record<string, string>; // common, region들, platform들

  private readonly prefix: {
    league: string;
    match: string;
    summoner: string;
  };

  private currentTftVersion: string;

  constructor(
    private readonly riotClientService: RiotClientService,
    private readonly settingService: SettingService,
  ) {
    this.baseUrl = {
      common: 'https://api.riotgames.com',
      ddragon: 'https://ddragon.leagueoflegends.com',

      [ERiotRegion.ASIA]: 'https://asia.api.riotgames.com',
      [ERiotRegion.AMERICA]: 'https://americas.api.riotgames.com',
      [ERiotRegion.EUROPE]: 'https://europe.api.riotgames.com',

      [ERiotPlatform.BR1]: 'https://br.api.riotgames.com',
      [ERiotPlatform.EUN1]: 'https://eun1.api.riotgames.com',
      [ERiotPlatform.EUW1]: 'https://euw1.api.riotgames.com',
      [ERiotPlatform.JP1]: 'https://jp1.api.riotgames.com',
      [ERiotPlatform.KR]: 'https://kr.api.riotgames.com',
      [ERiotPlatform.LA1]: 'https://la1.api.riotgames.com',
      [ERiotPlatform.LA2]: 'https://la2.api.riotgames.com',
      [ERiotPlatform.NA1]: 'https://na1.api.riotgames.com',
      [ERiotPlatform.OC1]: 'https://oc1.api.riotgames.com',
      [ERiotPlatform.TR1]: 'https://tr.api.riotgames.com',
      [ERiotPlatform.RU]: 'https://ru.api.riotgames.com',
      [ERiotPlatform.PH2]: 'https://ph.api.riotgames.com',
      [ERiotPlatform.SG2]: 'https://sg.api.riotgames.com',
      [ERiotPlatform.TH2]: 'https://th.api.riotgames.com',
      [ERiotPlatform.TW2]: 'https://tw.api.riotgames.com',
      [ERiotPlatform.VN2]: 'https://vn.api.riotgames.com',
    };
    this.prefix = {
      league: '/tft/league/v1',
      match: '/tft/match/v1',
      summoner: '/tft/summoner/v1',
    };

    this.settingService.getCurrentTftVersion().then((res) => {
      this.currentTftVersion = res;
    });
  }

  setCurrentTftVersion(version: string) {
    this.currentTftVersion = version;
  }

  async getLatestTftVersion(): Promise<string | null> {
    const url = `${this.baseUrl.ddragon}/api/versions.json`;
    const res = await this.riotClientService.send(url);
    if (!res.success) return null;

    return res.data[0];
  }

  async getTacticianFromDdragon(version: string) {
    const url = `${this.baseUrl.ddragon}/cdn/${version}/data/ko_KR/tft-tactician.json`;
    const res = await this.riotClientService.send<{
      type: string;
      version: string;
      data: Record<string, RiotDdragonTacticianDTO>;
    }>(url);
    if (!res.success) return null;

    return Object.values(res.data.data);
  }

  async getTraitFromDdragon(version: string) {
    const url = `${this.baseUrl.ddragon}/cdn/${version}/data/ko_KR/tft-trait.json`;
    const res = await this.riotClientService.send<{
      type: string;
      version: string;
      data: Record<string, RiotDdragonTraitDTO>;
    }>(url);
    if (!res.success) return null;

    return Object.values(res.data.data).filter(
      (t) => !t.id.includes('Tutorial'),
    );
  }

  async getChampFromDdragon(version: string) {
    const url = `${this.baseUrl.ddragon}/cdn/${version}/data/ko_KR/tft-champion.json`;
    const res = await this.riotClientService.send<{
      type: string;
      version: string;
      data: Record<string, RiotDdragonChampDTO>;
    }>(url);
    if (!res.success) return null;

    return Object.values(res.data.data);
  }

  async getItemFromDdragon(version: string) {
    const url = `${this.baseUrl.ddragon}/cdn/${version}/data/ko_KR/tft-item.json`;
    const res = await this.riotClientService.send<{
      type: string;
      version: string;
      data: Record<string, RiotDdragonItemDTO>;
    }>(url);
    if (!res.success) return null;

    return Object.values(res.data.data).filter(
      (item) => !item.id.includes('Tutorial'),
    );
  }

  async getAugmentFromDdragon(version: string) {
    const url = `${this.baseUrl.ddragon}/cdn/${version}/data/ko_KR/tft-augments.json`;
    const res = await this.riotClientService.send<{
      type: string;
      version: string;
      data: Record<string, RiotDdragonAugmentDTO>;
    }>(url);
    if (!res.success) return null;

    return Object.values(res.data.data).filter(
      (a) => !a.id.includes('Tutorial'),
    );
  }

  /** puuid 조회
   * @param name 소환사명
   * @param tag 태그
   * @param region 지역 (ERiotRegion)
   */
  async getPuuid(
    name: string,
    tag: string,
    region: ERiotRegion = ERiotRegion.ASIA,
  ): Promise<string | null> {
    const url = `${this.baseUrl[region]}/riot/account/v1/accounts/by-riot-id/${name}/${tag}`;
    const res = await this.riotClientService.send(url);
    if (!res.success) return null;

    return res.data.puuid; // NOTE: 암호화된 채로 넘어옴. 굳이 복호화하 필요 없이 그대로 쓰면 될듯.
  }

  /** 소환사 정보 조회
   * @param puuid 암호화된 puuid
   * @param platform 플랫폼 (ERiotPlatform)
   */
  async getSummoner(
    puuid: string,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotSummonerDTO | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.summoner}/summoners/by-puuid/${puuid}`;
    const res = await this.riotClientService.send<RiotSummonerDTO>(url);
    if (!res.success) return null;

    return res.data;
  }
  /** 소환사 닉네임 조회
   * @param puuid 암호화된 puuid
   * @param region 지역 (ERiotRegion)
   */
  async getSummonerNameByPuuid(
    puuid: string,
    region: ERiotRegion = ERiotRegion.ASIA,
  ): Promise<{ name: string; tag: string } | null> {
    const url = `${this.baseUrl[region]}/riot/account/v1/accounts/by-puuid/${puuid}`;
    const res = await this.riotClientService.send<{
      gameName: string;
      tagLine: string;
    }>(url);
    if (!res.success) return null;

    return { name: res.data.gameName, tag: res.data.tagLine };
  }

  /** 특정 유저의 매치 ID목록 조회
   * @param puuid 암호화된 puuid
   * @param region 지역 (ERiotRegion)
   * @param pagination 페이지네이션 옵션
   * @returns 매치 ID목록
   */
  async getMatchIdsByPuuid(
    puuid: string,
    region: ERiotRegion = ERiotRegion.ASIA,
    pagination?: {
      start?: number;
      startSeconds?: number;
      endSeconds?: number;
      count?: number;
    },
  ): Promise<string[] | null> {
    const start = pagination?.start ?? '';
    const startSeconds = pagination?.startSeconds ?? '';
    const endSeconds = pagination?.endSeconds ?? '';
    const count = pagination?.count ?? 200;
    const url = `${this.baseUrl[region]}${this.prefix.match}/matches/by-puuid/${puuid}/ids?start=${start}&startTime=${startSeconds}&endTime=${endSeconds}&count=${count}`;
    const res = await this.riotClientService.send<string[]>(url);
    if (!res.success) return null;

    return res.data;
  }

  /** 매치 상세 조회 */
  async getMatchById(
    matchId: string,
    region: ERiotRegion = ERiotRegion.ASIA,
  ): Promise<RiotMatchDTO | null> {
    const url = `${this.baseUrl[region]}${this.prefix.match}/matches/${matchId}`;
    const res = await this.riotClientService.send<RiotMatchDTO>(url);
    if (!res.success) return null;

    return res.data;
  }

  /**
   * 특정 유저의 현재 랭겜성적 조회
   * @returns 게임모드별로 한 객체씩 담긴 배열
   */
  async getLeagueEntriesByPuuid(
    puuid: string,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotLeagueEntryDTO[] | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/by-puuid/${puuid}`;
    const res = await this.riotClientService.send<RiotLeagueEntryDTO[]>(url);
    if (!res.success) return null;

    return res.data ?? null;
  }

  /** 특정 티어의 랭킹 (그마챌은 getLeagueItems 사용) */
  async getLeagueEntriesByTier(
    tier: ERiotTierRest,
    division: ERiotLeagueDivision,
    page: number = 1,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotLeagueEntryDTO[] | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/entries/${tier}/${division}?page=${page}`;
    const res = await this.riotClientService.send<RiotLeagueEntryDTO[]>(url);
    if (!res.success) return null;

    return res.data;
  }

  /** 랭킹 (그 or 마 or 챌) */
  async getLeagueItems(
    tier: ERiotTierTop,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotLeagueItemDTO[] | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/${tier.toLowerCase()}`;

    const res = await this.riotClientService.send<RiotLeagueListDTO>(url);
    if (!res.success) {
      return null;
    }

    return res.data.entries;
  }

  /** 특정 리그의 랭킹 */
  async getLeagueItemsByLeagueId(
    leagueId: string,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotLeagueItemDTO[] | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/${leagueId}`;
    const res = await this.riotClientService.send<RiotLeagueListDTO>(url);
    if (!res.success) return null;

    return res.data.entries;
  }

  /** 초고속모드 TOP 100 */
  async getTopOfTurbo(
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotTopRatedLadderEntryDTO[] | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/rated-ladders/${ERiotQueueType.TURBO}/top`;
    const res =
      await this.riotClientService.send<RiotTopRatedLadderEntryDTO[]>(url);
    if (!res.success) return null;

    return res.data;
  }
}

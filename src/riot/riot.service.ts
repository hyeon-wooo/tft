import { Injectable } from '@nestjs/common';
import { ERiotPlatform, ERiotQueueType, ERiotRegion } from './riot.enum';
import { RiotLeagueEntryDTO } from './dtos/riot.league.dto';
import { RiotClientService } from './riot-client.service';
import { SettingService } from 'src/setting/setting.service';
import { RiotMatchDTO } from './dtos/riot.match.dto';
import { RiotSummonerDTO } from './dtos/riot.summoner.dto';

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

  async getLatestTftVersion(): Promise<string | null> {
    const url = `https://ddragon.leagueoflegends.com/api/versions.json`;
    const res = await this.riotClientService.send(url);
    if (!res.success) return null;

    return res.data[0];
  }

  /** 프로필 아이콘 조회
   * @param iconNumber 프로필 아이콘 번호
   * @param version TFT 버전
   * @returns 프로필 아이콘 URL
   */
  getProfileIconUrl(
    iconNumber: number,
    version: string = this.currentTftVersion,
  ) {
    return `https://ddragon.leagueoflegends.com/cdn/${version}/img/profileicon/${iconNumber}.png`;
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

  /**
   * 특정 유저의 현재 랭겜성적 조회
   */
  async getLeagueEntryByPuuid(
    puuid: string,
    platform: ERiotPlatform = ERiotPlatform.KR,
  ): Promise<RiotLeagueEntryDTO | null> {
    const url = `${this.baseUrl[platform]}${this.prefix.league}/by-puuid/${puuid}`;
    const res = await this.riotClientService.send<RiotLeagueEntryDTO[]>(url);
    if (!res.success) return null;

    const rankedTft = res.data.find(
      (item) => item.queueType === ERiotQueueType.TFT,
    );

    return rankedTft ?? null;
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
      start: number;
      count: number;
    },
  ): Promise<string[] | null> {
    const start = pagination?.start ?? 0;
    const count = pagination?.count ?? 20;
    const url = `${this.baseUrl[region]}${this.prefix.match}/matches/by-puuid/${puuid}/ids?start=${start}&count=${count}`;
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
}

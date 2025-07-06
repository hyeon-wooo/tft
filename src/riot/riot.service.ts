import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError, AxiosInstance } from 'axios';
import { ERiotPlatform, ERiotRegion } from './riot.enum';
import { RiotSummonerDTO } from './riot.dto';

@Injectable()
export class RiotService {
  private readonly apiKey: string;
  private readonly api: AxiosInstance;
  private baseUrl: Record<string, string>; // common, region들, country들

  private readonly prefix: {
    league: string;
    match: string;
    summoner: string;
  };

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get('RIOT_API_KEY')!;
    this.api = axios.create({
      headers: {
        'X-Riot-Token': this.apiKey,
      },
    });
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
  }

  /** riot api 통신하는 직접적인 메서드. 예외처리 포함됨. */
  private async send<T = any>(
    url: string,
  ): Promise<
    { success: true; data: T } | { success: false; status: number; msg: string }
  > {
    try {
      const res = await this.api.get(url);
      return {
        success: true,
        data: res.data,
      };
    } catch (e) {
      const err = e as unknown as AxiosError;
      if (err.response?.data) {
        const data = err.response?.data as {
          status: {
            status_code: number;
            message: string;
          };
        };
        return {
          success: false,
          status: data.status.status_code ?? 0,
          msg: data.status.message ?? '',
        };
      }
      return {
        success: false,
        status: err.response?.status ?? 0,
        msg: err.response?.statusText ?? 'unknown error',
      };
    }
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
    const res = await this.send(url);
    console.log('res: ', res);
    if (!res.success) {
      return null;
    }
    return res.data.puuid; // NOTE: 암호화된 채로 넘어옴. 굳이 복호화하 필요 없이 그대로 쓰면 될듯.
  }

  async getSummoner(puuid: string, platform: ERiotPlatform = ERiotPlatform.KR) {
    const url = `${this.baseUrl[platform]}${this.prefix.summoner}/summoners/by-puuid/${puuid}`;
    const res = await this.send<RiotSummonerDTO>(url);
    if (!res.success) {
      return null;
    }
    return res.data;
  }
}

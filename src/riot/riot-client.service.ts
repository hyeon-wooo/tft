import { Injectable, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError, AxiosInstance } from 'axios';

/** 라이엇 api 호출을 담당하는 클래스. 라이엇의 rate limiting에 대응하여 동작하고, 규격화된 포맷으로 return함.
 * NOTE: 라이엇 rate limit: 초당 20 requests, 2분당 100 requests
 */
@Injectable()
export class RiotClientService implements OnModuleDestroy {
  // 초당 허용 요청 수 (라이엇 공식=20, 안전하게 19로 설정)
  private static readonly RATE_LIMIT_PER_SECOND = 19;
  // 2분(120초)당 허용 요청 수 (라이엇 공식=100, 안전하게 95로 설정)
  private static readonly RATE_LIMIT_PER_2MIN = 95;
  // 큐 polling 주기(ms). 초당 20 제한이므로 1초에 20번 처리하기 위해 1000ms / 20 = 50ms.
  private static readonly QUEUE_INTERVAL_MS = 50;

  private readonly apiKey: string;
  private readonly api: AxiosInstance;

  private readonly logger = new Logger(RiotClientService.name);

  // Rate limit 관련 필드
  private requestQueue: Array<{
    url: string;
    retryCount: number;
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
  }> = [];
  private requestsLastSecond: number[] = [];
  private requestsLast2Min: number[] = [];
  private interval: NodeJS.Timeout;

  constructor(
    private readonly configService: ConfigService,
    /** 테스트 환경에서 모킹한 axios 인스턴스를 주입하기 위해 사용. */
    @Optional() private readonly axiosInstance?: AxiosInstance,
  ) {
    this.apiKey = this.configService.get('RIOT_API_KEY')!;
    this.api =
      axiosInstance ??
      axios.create({
        headers: {
          'X-Riot-Token': this.apiKey,
        },
      });
    // QUEUE_INTERVAL_MS마다 큐에서 요청을 꺼내 처리
    this.interval = setInterval(
      () => this.popQueue(),
      RiotClientService.QUEUE_INTERVAL_MS,
    );
  }

  onModuleDestroy() {
    clearInterval(this.interval);
  }

  private popQueue() {
    const now = Date.now();
    // 1초, 2분 내 요청 기록 정리
    this.requestsLastSecond = this.requestsLastSecond.filter(
      (ts) => now - ts < 1_000,
    );
    this.requestsLast2Min = this.requestsLast2Min.filter(
      (ts) => now - ts < 120_000,
    );
    // rate limit 체크
    if (
      this.requestQueue.length > 0 &&
      this.requestsLastSecond.length <
        RiotClientService.RATE_LIMIT_PER_SECOND &&
      this.requestsLast2Min.length < RiotClientService.RATE_LIMIT_PER_2MIN
    ) {
      const { url, resolve, reject } = this.requestQueue.shift()!;
      this.requestsLastSecond.push(now);
      this.requestsLast2Min.push(now);
      this._send(url, 0, resolve, reject);
    }
  }

  /** 내부적으로 실제 riot api 요청을 보내는 메서드 (429 발생 시 재시도 요청을 큐 맨 앞에 넣음) */
  private async _send<T = any>(
    url: string,
    retryCount = 0,
    resolve: (value: any) => void,
    reject: (reason?: any) => void,
  ) {
    this.logger.verbose(`[RiotClient] ${url}`);

    try {
      const res = await this.api.get(url);
      resolve({ success: true, data: res.data });
      return;
    } catch (e) {
      const err = e as unknown as AxiosError;
      // 429(Too Many Requests) 처리
      if (err.response?.status === 429 && retryCount < 3) {
        const retryAfter = err.response.headers['retry-after'];
        this.logger.warn('[RiotClient] 429. Retry-After: ', retryAfter);
        let waitMs = 1000;
        if (retryAfter) {
          const retrySec = Number(retryAfter);
          if (!isNaN(retrySec)) {
            waitMs = retrySec * 1000;
          }
        }
        setTimeout(() => {
          this.requestQueue.unshift({
            url,
            retryCount: retryCount + 1,
            resolve: resolve || (() => {}),
            reject: reject || (() => {}),
          });
        }, waitMs);
        return { success: false, status: 429, msg: 'retrying' };
      }
      if (err.response?.data) {
        const data = err.response?.data as {
          status: {
            status_code: number;
            message: string;
          };
        };

        resolve({
          success: false,
          status: data.status.status_code ?? 0,
          msg: data.status.message ?? '',
        });
        return;
      }

      resolve({
        success: false,
        status: err.response?.status ?? 0,
        msg: err.response?.statusText ?? 'unknown error',
      });
      return;
    }
  }

  /** riot api 통신하는 직접적인 메서드. rate limit에 맞춰 큐잉 처리 */
  async send<T = any>(
    url: string,
  ): Promise<
    { success: true; data: T } | { success: false; status: number; msg: string }
  > {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ url, retryCount: 0, resolve, reject });
    });
  }
}

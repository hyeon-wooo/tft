import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { RiotClientService } from './riot-client.service';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('RiotClientService', () => {
  let service: RiotClientService;
  let configService: ConfigService;

  beforeEach(async () => {
    configService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'RIOT_API_KEY') return 'fake-api-key';
        return undefined;
      }),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RiotClientService,
        { provide: ConfigService, useValue: configService },
        {
          provide: RiotClientService,
          useValue: new RiotClientService(configService, mockedAxios),
        },
      ],
    }).compile();

    service = module.get<RiotClientService>(RiotClientService);
  });

  afterEach(() => {
    service.onModuleDestroy();
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('정상적으로 서비스가 정의되어 있음', () => {
    expect(service).toBeDefined();
  });

  it('Riot API 호출이 성공하면 success로 응답함', async () => {
    mockedAxios.create.mockReturnThis();
    mockedAxios.get.mockResolvedValue({ data: { foo: 'bar' } });

    const result = await service.send('/test');
    expect(result).toEqual({ success: true, data: { foo: 'bar' } });
    expect(mockedAxios.get).toHaveBeenCalledWith('/test');
  });

  it('429 에러 발생 시 재시도 후 정상적으로 처리함', async () => {
    mockedAxios.create.mockReturnThis();
    let callCount = 0;
    // 첫 번째 호출에서 429 에러 발생 -> 0.01초 대기 후 재시도 -> 두 번째 호출에서 정상 응답
    mockedAxios.get.mockImplementation(async () => {
      if (callCount++ === 0) {
        const error: any = new Error('429 Too Many Requests');
        error.response = { status: 429, headers: { 'retry-after': '0.01' } };
        throw error;
      }
      return { data: { foo: 'bar' } };
    });

    const promise = service.send('/rate-limited');
    await new Promise((resolve) => setTimeout(resolve, 70));
    const result = await promise;
    expect(result).toEqual({ success: true, data: { foo: 'bar' } });
    expect(mockedAxios.get).toHaveBeenCalledTimes(2);
  });

  it('onModuleDestroy 호출 시 clearInterval이 실행된다', () => {
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    service.onModuleDestroy();
    expect(clearIntervalSpy).toHaveBeenCalledWith((service as any).interval);
  });

  it('Riot API 에러 응답이 오면 실패 결과를 반환한다', async () => {
    mockedAxios.create.mockReturnThis();
    const error: any = new Error('Bad Request');
    error.response = {
      status: 400,
      data: { status: { status_code: 400, message: 'Bad Request' } },
    };
    mockedAxios.get.mockRejectedValue(error);

    const result = await service.send('/fail');
    expect(result).toEqual({
      success: false,
      status: 400,
      msg: 'Bad Request',
    });
  });

  it('알 수 없는 에러가 발생하면 unknown error를 반환한다', async () => {
    mockedAxios.create.mockReturnThis();
    const error: any = new Error('Unknown Error');
    error.response = undefined;
    mockedAxios.get.mockRejectedValue(error);

    const result = await service.send('/unknown');
    expect(result).toEqual({
      success: false,
      status: 0,
      msg: 'unknown error',
    });
  });
});

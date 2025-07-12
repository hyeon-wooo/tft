import { ApiProperty } from '@nestjs/swagger';

export class RiotSummonerDTO {
  @ApiProperty({
    description: '소환사ID (summoner id)',
  })
  id: string;

  @ApiProperty({
    description: '암호화된 puuid',
  })
  puuid: string;

  @ApiProperty({
    description: '아이콘 아이디',
  })
  profileIconId: number;

  @ApiProperty({
    description: '마지막 수정일시. 밀리초단위의 타임스탬프',
  })
  revisionDate: number;

  @ApiProperty({
    description: '레벨',
  })
  summonerLevel: number;
}

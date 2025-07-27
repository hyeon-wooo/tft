import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { EPatchDirection } from '../version.enum';

class PatchContentItemDTO {
  @ApiProperty({
    description: '패치 방향. UP=상향, DOWN=하향, CHANGE=변경',
    enum: EPatchDirection,
  })
  direction: EPatchDirection;

  @ApiProperty({ description: '이전 값' })
  before?: string;

  @ApiProperty({ description: '새로운 값' })
  after?: string;

  @ApiProperty({
    description:
      '설명. before/after처럼 값의 변화가 아닌 한줄 설명이 필요할 때 사용. 주로 CHANGE일 때 사용.',
  })
  description?: string;
}
class PatchContentDTO {
  @ApiPropertyOptional({ description: '챔피언ID 등 필요 시 사용 (아직 미정)' })
  riotId?: string;

  @ApiProperty({ description: '이미지 URL (before버전 기준)' })
  url: string;

  @ApiProperty({ description: '이름' })
  name: string;

  @ApiProperty({
    description: '패치 방향. UP=상향, DOWN=하향, CHANGE=변경',
    enum: EPatchDirection,
  })
  direction?: EPatchDirection;

  @ApiProperty({
    description: '패치 세부내용 (챔피언 능력치, 아이템 효과 등)',
    type: [PatchContentItemDTO],
  })
  patches: PatchContentItemDTO[];
}

export class PatchVersionDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiPropertyOptional({ description: '관리자 참고용 메모' })
  memo?: string;

  @ApiProperty({ description: '버전명' })
  version: string;

  @ApiProperty({ description: '출시일 timestamp' })
  releaseTs: number;

  @ApiProperty({
    description:
      'insert 시 false, 이후 해당 패치의 아이템/특성/증강체 등이 update되면 true로 update. 서버 실행 시 active인 가장 마지막 버전을 현재 버전으로 삼음.',
  })
  active: boolean;

  @ApiProperty({ description: '시스템 패치 내용', type: [String] })
  systemPatches: string[];

  @ApiProperty({ description: '챔피언 패치 내용', type: [PatchContentDTO] })
  championPatches: PatchContentDTO[];

  // 아이템 패치 내용
  @ApiProperty({ description: '아이템 패치 내용', type: [PatchContentDTO] })
  itemPatches: PatchContentDTO[];

  // 특성 패치 내용
  @ApiProperty({ description: '특성 패치 내용', type: [PatchContentDTO] })
  traitPatches: PatchContentDTO[];

  // 증강체 패치 내용
  @ApiProperty({ description: '증강체 패치 내용', type: [PatchContentDTO] })
  augmentPatches: PatchContentDTO[];
}

export class VersionCreateBodyDTO {
  @ApiProperty({ description: '버전명' })
  version: string;
  @ApiProperty({ description: '출시일 (YYYY-MM-DD)' })
  releaseDate: string;

  @ApiProperty({ description: '시스템 패치 내용', type: [String] })
  systemPatches: string[];

  @ApiProperty({ description: '챔피언 패치 내용', type: [PatchContentDTO] })
  championPatches: PatchContentDTO[];

  // 아이템 패치 내용
  @ApiProperty({ description: '아이템 패치 내용', type: [PatchContentDTO] })
  itemPatches: PatchContentDTO[];

  // 특성 패치 내용
  @ApiProperty({ description: '특성 패치 내용', type: [PatchContentDTO] })
  traitPatches: PatchContentDTO[];

  // 증강체 패치 내용
  @ApiProperty({ description: '증강체 패치 내용', type: [PatchContentDTO] })
  augmentPatches: PatchContentDTO[];
}
export class VersionUpdateBodyDTO extends VersionCreateBodyDTO {
  @ApiPropertyOptional({ description: '게임버전' })
  gameVersion?: string;
}

export class VersionActivateBodyDTO {
  @ApiProperty({ description: '활성화 여부' })
  active: boolean;
}

export class VersionListQueryDTO {
  @ApiPropertyOptional({ description: '활성화여부. y | n' })
  active: 'y' | 'n';
}

export class VersionListItemDTO extends OmitType(PatchVersionDTO, [
  'systemPatches',
  'championPatches',
  'itemPatches',
  'traitPatches',
  'augmentPatches',
]) {}
export class VersionListResponseDTO {
  @ApiProperty({ description: '목록', type: [VersionListItemDTO] })
  list: VersionListItemDTO[];
}

export class VersionDetailResponseDTO {
  @ApiProperty({ description: '버전' })
  version: PatchVersionDTO;
}

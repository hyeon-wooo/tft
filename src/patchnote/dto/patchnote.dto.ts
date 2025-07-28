import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { EPatchDirection } from '../patchnote.enum';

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

export class PatchNoteDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiPropertyOptional({ description: '관리자 참고용 메모' })
  memo?: string;

  @ApiProperty({ description: '버전명' })
  version: string;

  @ApiProperty({ description: '해당 패치가 속한 시즌' })
  season: number;

  @ApiProperty({ description: '출시일 timestamp' })
  releaseTs: number;

  @ApiProperty({
    description: 'active인 것만 프론트에 보여줌',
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

export class PatchNoteCreateBodyDTO extends OmitType(PatchNoteDTO, [
  '_id',
  'releaseTs',
]) {
  @ApiProperty({ description: '출시일 (YYYY-MM-DD)' })
  releaseDate: string;
}
export class PatchNoteUpdateBodyDTO extends PatchNoteCreateBodyDTO {}

export class PatchNoteListQueryDTO {
  @ApiPropertyOptional({ description: '활성화 여부. y | n' })
  active: 'y' | 'n';
}

class PatchNoteListItemPatchDTO {
  @ApiProperty({ description: '패치버전명' })
  version: string;
  @ApiProperty({ description: '출시일 timestamp' })
  releaseTs: number;
}
class PatchNoteListItemDTO {
  @ApiProperty({ description: '시즌번호' })
  season: number;
  @ApiProperty({ description: '시즌명' })
  seasonName: string;
  @ApiProperty({
    description: '패치버전 목록',
    type: [PatchNoteListItemPatchDTO],
  })
  patches: PatchNoteListItemPatchDTO[];
}
export class PatchNoteListResponseDTO {
  @ApiProperty({ description: '목록', type: [PatchNoteListItemDTO] })
  list: PatchNoteListItemDTO[];
}

export class PatchNoteDetailResponseDTO {
  @ApiProperty({ description: '패치노트 상세 내용', type: PatchNoteDTO })
  patchnote: PatchNoteDTO;
}

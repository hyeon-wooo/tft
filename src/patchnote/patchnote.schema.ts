import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { DefaultDocument } from 'src/common/default.schema';
import { EPatchDirection } from './patchnote.enum';

export type PatchNoteDocument = HydratedDocument<PatchNote>;

class PatchContentItem {
  @Prop({ type: EPatchDirection })
  direction: EPatchDirection;

  @Prop({ type: String, required: false })
  before?: string;

  @Prop({ type: String, required: false })
  after?: string;

  @Prop({ type: String, required: false })
  description?: string;

  @Prop({ type: String, required: false })
  descriptionKo?: string;
}
class PatchContent {
  // 챔피언ID 등 필요 시 사용.
  @Prop({ type: String, required: false })
  id?: string;

  // 이미지 URL (before버전 기준)
  @Prop({ type: String })
  url: string;

  // 이름 (기본)
  @Prop({ type: String })
  name: string;

  // 이름 (한국어)
  @Prop({ type: String, required: false })
  nameKo?: string;

  // 패치 방향 (상향/하향/변경)
  @Prop({ type: EPatchDirection, required: false })
  direction?: EPatchDirection;

  // 패치 세부내용 (챔피언 능력치, 아이템 효과 등)
  @Prop({ type: [PatchContentItem] })
  patches: PatchContentItem[];
}

@Schema()
export class PatchNote extends DefaultDocument {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: string;

  @Prop({ type: String, required: false })
  memo?: string;

  // 패치버전 (14.8, 15.1 등 라이엇 패치노트에 적혀있는 버전)
  @Prop({ type: String })
  version: string;

  // 해당 패치가 속한 시즌
  @Prop({ type: Number })
  season: number;

  @Prop({ type: Number })
  releaseTs: number;

  // active된것만 프론트에 보여줌
  @Prop({ type: Boolean, default: false })
  active: boolean;

  // 시스템 패치 내용
  @Prop({ type: [String] })
  systemPatches: string[];

  // 챔피언 패치 내용
  @Prop({ type: [PatchContent] })
  championPatches: PatchContent[];

  // 아이템 패치 내용
  @Prop({ type: [PatchContent] })
  itemPatches: PatchContent[];

  // 특성 패치 내용
  @Prop({ type: [PatchContent] })
  traitPatches: PatchContent[];

  // 증강체 패치 내용
  @Prop({ type: [PatchContent] })
  augmentPatches: PatchContent[];
}

export const PatchNoteSchema = SchemaFactory.createForClass(PatchNote);

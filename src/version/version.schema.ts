import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EPatchDirection } from './version.enum';

export type PatchVersionDocument = HydratedDocument<PatchVersion>;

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
  @Prop({ type: String })
  nameKo: string;

  // 패치 방향 (상향/하향/변경)
  @Prop({ type: EPatchDirection, required: false })
  direction?: EPatchDirection;

  // 패치 세부내용 (챔피언 능력치, 아이템 효과 등)
  @Prop({ type: [PatchContentItem] })
  patches: PatchContentItem[];
}

@Schema()
export class PatchVersion {
  @Prop({ type: Types.ObjectId })
  _id: string;

  @Prop({ type: String, required: false })
  memo?: string;

  @Prop({ type: String })
  version: string;

  @Prop({ type: Number })
  releaseTs: number;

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

export const PatchVersionSchema = SchemaFactory.createForClass(PatchVersion);

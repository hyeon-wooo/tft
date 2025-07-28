import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EPatchDirection } from './version.enum';
import { DefaultDocument } from 'src/common/default.schema';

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
export class PatchVersion extends DefaultDocument {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: string;

  @Prop({ type: String, required: false })
  memo?: string;

  // 패치버전 (14.8, 15.1 등 라이엇 패치노트에 적혀있는 버전)
  @Prop({ type: String })
  version: string;

  // 게임버전. (15.14, 15.15 등 X.Y)
  @Prop({ type: String, required: false })
  gameVersion?: string;

  // gameVersion와 일치하는 ddragon이 release 되면 해당 버전의 ddragon에서 데이터 fetch한 후 버전명 기입 (X.Y.Z)
  @Prop({ type: String, nullable: true, default: null })
  ddragonVersion: string | null;

  @Prop({ type: Number })
  releaseTs: number;

  // insert 시 false, 이후 해당 패치의 아이템/특성/증강체 등이 update되면 true로 update. 서버 실행 시 active인 가장 마지막 버전을 현재 버전으로 삼음.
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

export const PatchVersionSchema = SchemaFactory.createForClass(PatchVersion);

import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Image } from 'src/image/image.schema';
import { Item } from 'src/item/item.schema';
import { Trait } from 'src/trait/trait.schema';

export type ChampDocument = HydratedDocument<Champ>;

@Schema()
export class Champ {
  @Prop({ type: String })
  // 라이엇에서 지정하는 고유ID
  _id: string;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop()
  // 코스트와 동일해보임
  tier: number;

  @Prop({ default: true })
  // 실제 챔피언인지 아니면 미니언이나 R-080T처럼 챔피언이 아닌지.
  isRealChamp: boolean;

  // TODO: 이미지들 업로드 + image schema와 연결

  @Prop()
  // 원본 이미지 경로 (ddragon baseurl과 합쳐서 사용. 1:1비율이 아니라서 안쓸듯)
  originalImgPath: string;

  @Prop({ type: String, required: false })
  // 썸네일 이미지 경로 (128 x 128) (s3 baseurl과 합쳐서 사용)
  imgPath?: string;

  @Prop({ type: String, required: false })
  // 썸네일 이미지 경로 (64 x 64) (s3 baseurl과 합쳐서 사용)
  imgPath64?: string;

  @Prop({ index: true })
  // 시즌번호 (14, 15 등)
  season: number;

  // 팀코드 생성 시 활용할 챔피언코드번호. 따로 제공하는 곳이 없어서 롤체지지 배치툴 이용해서 하나하나 따와서 update시켜야함.
  @Prop({ type: String, required: false })
  code?: string;

  @Prop()
  // db에 저장한 시간 (ms timestamp)
  ts: number;

  @Prop({ type: Boolean, default: true })
  // 활성화 여부 (활성화된 챔피언만 다룸)
  active: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Image', required: false })
  image?: Image;

  // 능력치
  @Prop({ type: Object, required: false })
  stat?: {
    // 체력 (1성)
    hp1: number;
    // 체력 (2성)
    hp2: number;
    // 체력 (3성)
    hp3: number;

    // 공격력 (1성)
    att1: number;
    // 공격력 (2성)
    att2: number;
    // 공격력 (3성)
    att3: number;

    // 대미지 (1성)
    dps1: number;
    // 대미지 (2성)
    dps2: number;
    // 대미지 (3성)
    dps3: number;

    // 공격 사거리 (1~5)
    attRange: number;
    // 공격 속도
    attSpeed: number;

    // 방어력
    armorPhysical: number;
    // 마법 저항력
    armorMagic: number;

    // 전투 시작 시의 초기 마나
    mana: number;
  };

  // 스킬 정보
  @Prop({
    type: {
      name: String,
      nameKo: String,
      descriptions: [String],
      effects: [String],
      mana: Number,
      image: { type: Types.ObjectId, ref: 'Image', required: false },
    },
    required: false,
  })
  skill?: {
    name: string;
    nameKo: string;

    descriptions: string[];
    effects: string[];

    // 마나소모량
    mana: number;

    image: string;
  };

  // 챔피언이 속한 특성(시너지)
  @Prop({ type: [Types.ObjectId], ref: 'Trait', required: false })
  traits?: Trait[];

  // 추천 아이템 빌드
  @Prop({
    type: [
      {
        items: [{ type: String, ref: 'Item' }], // 아이템ID 배열
        avgRank: Number,
        top4Rate: Number,
        top1Rate: Number,
        games: Number,
      },
    ],
    required: false,
    default: [],
  })
  recommendItems?: {
    // 아이템 배열
    items: Item[];
    // 평균순위
    avgRank: number;
    // 순방 확률
    top4Rate: number;
    // 1등 확률
    top1Rate: number;
    // 게임 수
    games: number;
  }[];
}

export const ChampSchema = SchemaFactory.createForClass(Champ);

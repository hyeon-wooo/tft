import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { EImageUsage } from '../image.enum';

export class ImageUploadRequestDTO {
  @ApiProperty({
    description:
      '이미지 용도. champion_icon=챔피언사진, item_icon=아이템사진, other=기타',
  })
  @IsEnum(EImageUsage)
  usage: EImageUsage;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: '업로드할 이미지 파일',
  })
  image: Express.Multer.File;
}

export class ImageUploadResponseDTO {
  @ApiProperty({ description: '이미지 ID' })
  imageId: String;
}

export class ImageUrlDTO {
  @ApiProperty({ description: '원본 이미지 경로' })
  @IsString()
  url: string;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (256 x 256)',
    nullable: true,
  })
  url256: string | null;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (128 x 128)',
    nullable: true,
  })
  url128: string | null;

  @ApiProperty({
    type: String,
    description: '썸네일 이미지 경로 (64 x 64)',
    nullable: true,
  })
  url64: string | null;
}

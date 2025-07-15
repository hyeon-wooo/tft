import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { EImageUsage } from './image.enum';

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

import {
  Body,
  Controller,
  Logger,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as path from 'path';
import * as fs from 'fs';
import { ImageService } from './image.service';
import { diskStorage } from 'multer';
import { v4 } from 'uuid';
import { EImageUsage } from './image.enum';
import { sendSuccessRes } from 'src/common/generateResponse';
import { ApiCommonResponse } from 'src/common/common.dto';
import { ImageUploadRequestDTO, ImageUploadResponseDTO } from './dto/image.dto';

@Controller('image')
@ApiTags('image; 이미지 업로드')
export class ImageController {
  private readonly logger = new Logger(ImageController.name);

  constructor(private readonly service: ImageService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: 'upload/image',
        filename(_, file, callback): void {
          const uuid = v4();
          return callback(
            null,
            `${uuid}.${file.originalname.split('.').pop()}`,
          );
        },
      }),
    }),
  )
  @ApiOperation({ summary: '이미지 업로드' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImageUploadRequestDTO })
  @ApiCommonResponse('POST', ImageUploadResponseDTO)
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      usage?: EImageUsage;
    },
  ) {
    const dir = this.service.getDir(body.usage); // "usage/YYYY/MM/DD"
    const filePath = path.join(dir, file.filename); // "usage/YYYY/MM/DD/uuid.jpg"
    const ext = file.originalname.split('.').pop()?.toLowerCase();
    fs.renameSync(
      file.path,
      path.join(process.cwd(), 'upload', 'image', filePath),
    ); // 파일 이동 (upload/image/uuid.jpg -> upload/image/usage/YYYY/MM/DD/uuid.jpg)

    const created = await this.service.create({
      usage: body.usage ?? EImageUsage.OTHER,
      path: filePath,
      isUploadedS3: false,
    });

    const fileId = created._id.toString();

    // 리사이징 -> s3 업로드 -> 로컬파일 삭제
    let removingPaths: string[] = [];
    this.service
      .resize(fileId, filePath)
      .then((paths) => {
        if (!paths) return;
        removingPaths = [
          paths.path,
          paths.path256,
          paths.path128,
          paths.path64,
        ];

        return Promise.all([
          this.service.uploadS3(paths.path, `image/${ext}`),
          this.service.uploadS3(paths.path256, `image/${ext}`),
          this.service.uploadS3(paths.path128, `image/${ext}`),
          this.service.uploadS3(paths.path64, `image/${ext}`),
        ]);
      })
      .then(() => {
        return this.service.update(fileId, {
          isUploadedS3: true,
        });
      })
      .then(() => {
        removingPaths.forEach((path) => {
          this.service.removeLocal(path);
        });
      })
      .catch((e) => {
        this.logger.error(`[ImageResize/Upload Failed] ${e}`);
      });

    return sendSuccessRes({ imageId: fileId });

    // if (body.usage !== EFileUsage.CAMPAIGN_CONTENT)
    //   return sendSuccessRes({ imageId: fileId });

    // const created = await this.service.findOne({ id: fileId });
    // if (!created) return sendFailRes('존재하지 않는 파일입니다.');

    // return sendSuccessRes({ imageId: fileId, path: created.path });
  }
}

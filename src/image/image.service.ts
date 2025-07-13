import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { EImageUsage } from './image.enum';
import { InjectModel } from '@nestjs/mongoose';
import { Image, ImageDocument } from './image.schema';
import { Model } from 'mongoose';
import * as sharp from 'sharp';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ImageService {
  private s3: S3Client;
  private bucket: string;
  public s3ObjectBaseUrl = 'https://brosgg.s3.ap-northeast-2.amazonaws.com';

  constructor(
    @InjectModel(Image.name) private model: Model<ImageDocument>,
    private configService: ConfigService,
  ) {
    this.s3 = new S3Client({
      region: configService.get('AWS_REGION')!,
      credentials: {
        accessKeyId: configService.get('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: configService.get('AWS_SECRET_ACCESS_KEY')!,
      },
    });
    this.bucket = configService.get('AWS_S3_BUCKET')!;
  }

  getDir(usage: EImageUsage = EImageUsage.OTHER) {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');

    const dir = path.join(
      process.cwd(),
      'upload',
      'image',
      usage,
      `${year}`,
      `${month}`,
      `${day}`,
    );
    fs.mkdirSync(dir, { recursive: true });

    return `${usage}/${year}/${month}/${day}`;
  }

  async create(image: Partial<Image>) {
    const newImage = new this.model(image);
    await newImage.save();
    return newImage;
  }

  // 원본이미지 썸네일 생성 후 db업데이트
  async resize(fileId: string, originPath: string) {
    const dir = path.join(process.cwd(), 'upload', 'image');
    const originFullPath = path.join(dir, originPath);
    const ext = '.jpg';

    if (!fs.existsSync(originFullPath)) return;

    const sharpImage = await sharp(originFullPath).withMetadata({
      exif: {
        IFD0: {
          Orientation: '1',
        },
      },
    });

    // 1. 256x256 썸네일
    const path256 = originPath.replace(/(\.\w+)$/, '_256' + ext);
    const path256FullPath = path.join(dir, path256);
    await sharpImage
      .resize(256, 256, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toFile(path256FullPath);

    // 2. 128x128 썸네일
    const path128 = originPath.replace(/(\.\w+)$/, '_128' + ext);
    const path128FullPath = path.join(dir, path128);
    await sharpImage
      .resize(128, 128, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toFile(path128FullPath);

    // 3. 64x64 썸네일
    const path64 = originPath.replace(/(\.\w+)$/, '_64' + ext);
    const path64FullPath = path.join(dir, path64);
    await sharpImage
      .resize(64, 64, { fit: 'cover' })
      .jpeg({ quality: 90 })
      .toFile(path64FullPath);

    await this.model.findByIdAndUpdate(fileId, {
      path256,
      path128,
      path64,
    });

    return {
      path: originPath,
      path256,
      path128,
      path64,
    };
  }

  async uploadS3(key: string, fileType: string): Promise<boolean> {
    // key: 예) usage/2024/06/01/uuid.png
    const filePath = path.join(process.cwd(), 'upload', 'image', key);
    if (!fs.existsSync(filePath)) {
      console.log('#1', filePath);
      return false;
    }

    const fileContent = fs.readFileSync(filePath);

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: fileContent,
      ContentType: fileType,
    });

    try {
      await this.s3.send(command);
      return true;
    } catch (e) {
      console.error('S3 업로드 실패:', e);
      return false;
    }
  }

  async update(id: string, image: Partial<Image>) {
    return this.model.findByIdAndUpdate(id, image, { new: true });
  }

  async removeLocal(filePath: string) {
    const targetPath = path.join(process.cwd(), 'upload', 'image', filePath);
    if (!fs.existsSync(targetPath)) return;

    fs.unlinkSync(targetPath);
  }
}

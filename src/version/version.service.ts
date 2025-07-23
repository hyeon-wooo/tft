import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PatchVersion } from './version.schema';
import { Model } from 'mongoose';

@Injectable()
export class VersionService {
  constructor(
    @InjectModel(PatchVersion.name)
    private model: Model<PatchVersion>,
  ) {}
}

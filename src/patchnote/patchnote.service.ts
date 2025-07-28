import { Injectable } from '@nestjs/common';
import { DefaultObjectService } from 'src/common/default.service';
import { PatchNote } from './patchnote.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class PatchnoteService extends DefaultObjectService<PatchNote> {
  constructor(
    @InjectModel(PatchNote.name)
    model: Model<PatchNote>,
  ) {
    super(model);
  }
}

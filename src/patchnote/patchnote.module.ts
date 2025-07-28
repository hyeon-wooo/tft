import { Module } from '@nestjs/common';
import { PatchnoteController } from './patchnote.controller';
import { PatchnoteService } from './patchnote.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PatchNote, PatchNoteSchema } from './patchnote.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PatchNote.name, schema: PatchNoteSchema },
    ]),
  ],
  controllers: [PatchnoteController],
  providers: [PatchnoteService],
})
export class PatchnoteModule {}

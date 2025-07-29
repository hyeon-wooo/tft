import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Deck, DeckDocument, DeckStats } from './deck.schema';
import { Model } from 'mongoose';
import { DefaultObjectService } from 'src/common/default.service';
import { DeckListItemStatDTO, DeckSummaryDTO } from './dto/deck.dto';
import { VersionService } from 'src/version/version.service';

@Injectable()
export class DeckService extends DefaultObjectService<Deck> {
  constructor(
    @InjectModel(Deck.name) model: Model<Deck>,
    private versionService: VersionService,
  ) {
    super(model);
  }

  async getSummaryList(options?: {
    versions?: string[];
  }): Promise<DeckSummaryDTO[]> {
    let versions: string[] = options?.versions ?? [];
    if (!versions.length) {
      const versionList = (
        await this.versionService.getActiveGameVersions()
      ).slice(0, 2);
      versions = versionList;
    }

    const list = await this.findMany({
      filter: {
        gameVersion: { $in: versions },
      },
      sort: {
        gameVersion: -1,
      },
      exclude: [
        'allChampionIds',
        'allItemRiotIds',
        'stats',
        'augmentIds',
        'coreChampions',
        'levelUpRounds',
        'info',
        'teamCode',
        'showingInfo',
      ],
    });

    return list.map((deck) => {
      return {
        _id: deck._id.toString(),
        name: deck.name ?? '이름미정',
        gameVersion: deck.gameVersion,
      };
    });
  }
}

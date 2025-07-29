import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Match, MatchDocument, MatchParticipantInMatch } from './match.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import { MatchParticipantService } from './participant/match-participant.service';
import { RiotService } from 'src/riot/riot.service';
import {
  ERiotQueueId,
  ERiotQueueIdMap,
  ERiotQueueType,
  ERiotRegion,
} from 'src/riot/riot.enum';
import { wait } from 'src/lib/util/common.util';
import { TacticianService } from 'src/tactician/tactician.service';
import { getTacticianIconUrl } from 'src/lib/util/riot.util';
import { MatchParticipant } from './participant/match-participant.schema';
import { VersionService } from 'src/version/version.service';
import { ChampService } from 'src/champ/champ.service';
import { ItemService } from 'src/item/item.service';
import { TraitService } from 'src/trait/trait.service';
import { convertToTraitDTO } from 'src/trait/dto/converter';
import { convertToChampDetail } from 'src/champ/dto/converter';
import { convertToItemDTO } from 'src/item/dto/conveter';
import { MatchListItemDTO } from './dto/match.dto';

@Injectable()
export class MatchService {
  private readonly logger = new Logger(MatchService.name);

  constructor(
    @InjectModel(Match.name) private model: Model<Match>,
    private participantService: MatchParticipantService,
    private riotService: RiotService,
    private tacticianService: TacticianService,
    private versionService: VersionService,
    private traitService: TraitService,
    private champService: ChampService,
    private itemService: ItemService,
  ) {}

  async getMatchById(id: string) {
    return this.model.findById(id).lean();
  }

  async count(filter: FilterQuery<MatchDocument>) {
    return this.model.countDocuments(filter);
  }

  // 최근 n개 게임 통계. limit없으면 시즌 전체
  async getRecentStats(puuid: string, season: number, limit?: number) {
    const found = await this.participantService.findManyByFilter(
      {
        puuid,
        season,
        queue: ERiotQueueType.TFT,
      },
      { limit },
    );

    // 등수 통계: 평균등수, 순방수, 우승수, 등수 분포 (1등 몇개, 2등 몇개, ...)
    const placementStats = {
      games: found.length,
      count: {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
        7: 0,
        8: 0,
      },
    };

    // 챔피언 통계: 챔피언별 게임수/평균등수. 게임수 desc
    const championStats: Record<
      string,
      {
        // 이 챔피언이 포함된 게임수
        games: number;
        // 이 챔피언이 포함된 게임의 등수 총합
        placementSum: number;
      }
    > = {};

    // 시너지 통계: 시너지별 게임수/평균등수. 게임수 desc
    const traitStats: Record<
      string,
      {
        // 이 시너지가 포함된 게임수
        games: number;
        // 이 시너지가 포함된 게임의 등수 총합
        placementSum: number;
      }
    > = {};

    for (const p of found) {
      placementStats.count[p.placement]++;

      for (const unit of p.units) {
        const id = unit.id;
        if (!championStats[id])
          championStats[id] = { games: 0, placementSum: 0 };
        championStats[id].games++;
        championStats[id].placementSum += p.placement;
      }

      for (const trait of p.traits) {
        const id = trait.id;
        if (!traitStats[id]) traitStats[id] = { games: 0, placementSum: 0 };
        traitStats[id].games++;
        traitStats[id].placementSum += p.placement;
      }
    }

    /**
     * {
     *  placementStats: {
     *    games: 20,
     *    count: {
     *      1: 0,
     *      2: 0,
     *      3: 0,
     *      ...
     *    },
     *  },
     *  championStats: [
     *    {id: 'TFT14_Zed', games: 20, placementSum: 100},
     *    {id: 'TFT14_Brand', games: 10, placementSum: 50},
     *    ...
     *  ],
     *  synergystats: [
     *    {id: 'TFT14_Techie', games: 20, placementSum: 100},
     * }
     */
    return {
      placementStats,
      cmapionStats: Object.entries(championStats)
        .map(([champId, stat]) => ({ id: champId, ...stat }))
        .sort((a, b) => b.games - a.games || a.placementSum - b.placementSum),
      traitStats: Object.entries(traitStats)
        .map(([synergyId, stat]) => ({ id: synergyId, ...stat }))
        .sort((a, b) => b.games - a.games || a.placementSum - b.placementSum),
    };
  }

  // 전적갱신
  async refreshMatchByPuuid(
    puuid: string,
    currentSeason: number,
    recentGameTs?: number | null,
  ) {
    const tacticians = await this.tacticianService.findAll();

    // db에 저장된 마지막 게임의 다음 초를 라이엇에 start seconds로 전달해서 fetch.
    let startSeconds = recentGameTs
      ? Math.floor(recentGameTs / 1000) + 10 // 마지막 게임의 ts에서 1초만 늘리면 다음 게임이 나올 줄 알았는데, 해당 ts의 마지막게임까지 응답함. 한 4~5초 늘리니까 더이상 마지막게임이 안나오던데, 조금 더 여유롭게 10초 늘림.
      : undefined;

    const ids: string[] = [];

    const limit = 200;
    let start = 0;
    while (true) {
      const matchIds = await this.riotService.getMatchIdsByPuuid(
        puuid,
        ERiotRegion.ASIA,
        {
          startSeconds,
          count: limit,
          start,
        },
      );
      if (!matchIds) break;

      ids.push(...matchIds);
      if (matchIds.length < limit) break;

      start += limit;
    }
    this.logger.verbose(`matchIds: ${ids.length}`);

    let lastMatchTs = 0;
    let top1 = 0;
    let placementSum = 0;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const match = await this.riotService.getMatchById(id, ERiotRegion.ASIA);
      if (!match) continue;

      // 다음시즌 정보가 입력되기 전에 시즌이 시작되었다면 아직 데이터 수집하지 않음
      if (match.info.tft_set_number > currentSeason) continue;

      if (!lastMatchTs) lastMatchTs = match.info.game_datetime;

      const participants: Partial<MatchParticipant>[] = [];

      const gameVersion =
        match.info.game_version.match(/Releases\/(\d+\.\d+)/)?.[1] ??
        match.info.game_version; // "Linux Version 15.13.693.4876 (Jun 27 2025/14:33:16) [PUBLIC] <Releases/15.13>" 의 마지막 "15.13"

      const creating = new this.model({
        queueType: ERiotQueueIdMap[match.info.queue_id],
        ts: match.info.game_datetime,
        gameLength: Math.ceil(match.info.game_length),
        season: match.info.tft_set_number,
        ver: gameVersion,

        participants: match.info.participants.map((p) => {
          // 랭겜 + 이번시즌 + 자기자신 + 1등 -> top1 += 1
          if (
            match.info.queue_id === ERiotQueueId.TFT &&
            match.info.tft_set_number === currentSeason &&
            p.puuid === puuid
          ) {
            placementSum += p.placement;
            if (p.placement === 1) top1++;
          }

          const tactician = tacticians.find(
            (t) => t.riotId === p.companion.item_ID,
          );

          const traits = p.traits
            .filter((t) => t.tier_current > 0)
            .map((t) => {
              return {
                id: t.name,
                cntUnit: t.num_units,
                activeLevel: t.tier_current,
                colorNum: t.style,
              };
            });

          participants.push({
            _id: new Types.ObjectId(),
            matchId: id,
            puuid: p.puuid,
            match: id,
            season: match.info.tft_set_number,
            gameVersion,
            queue: ERiotQueueIdMap[match.info.queue_id],
            placement: p.placement,
            traits,
            units: p.units.map((u) => {
              return {
                id: u.character_id,
                itemIds: u.itemNames,
                star: u.tier,
              };
            }),
          });

          return {
            puuid: p.puuid,
            name: p.riotIdGameName,
            tag: p.riotIdTagline,
            gold: p.gold_left,
            lastRound: `${Math.ceil(p.last_round / 4)}-${p.last_round % 4 || 4}`,
            level: p.level,
            placement: p.placement,
            deal: p.total_damage_to_players,

            tactician: {
              name: tactician?.name ?? '',
              url: tactician?.url ?? '',
            },
            traits,
            units: p.units.map((u) => {
              return {
                id: u.character_id,
                itemIds: u.itemNames,
                star: u.tier,
              };
            }),
          };
        }),
      });

      // match 저장
      await this.model.updateOne(
        { _id: id },
        { $set: creating },
        { upsert: true },
      );

      await this.participantService.upsertMany(participants);

      await wait(1000);
    }

    return { lastMatchTs, top1, placementSum };
  }

  async parseMatchDetailParticipant(
    participant: MatchParticipantInMatch,
    gameVersion: string,
    season: number,
  ): Promise<Pick<MatchListItemDTO, 'traits' | 'units'>> {
    const traitList =
      await this.traitService.getTraitsByGameVersion(gameVersion);
    const championList = await this.champService.getChampsBySeason(season);
    const itemList = await this.itemService.getItemsByGameVersion(gameVersion);

    return {
      traits: participant.traits
        .map((t) => {
          const trait = traitList.find(
            (cachedTrait) => cachedTrait.riotId === t.id,
          );
          if (!trait) return null;
          return {
            trait: convertToTraitDTO(trait),
            cntUnit: t.cntUnit,
            activeLevel: t.activeLevel,
            colorNum: t.colorNum,
          };
        })
        .filter((t) => t !== null),
      units: participant.units
        .map((u) => {
          const champion = championList.find(
            (cachedChamp) => cachedChamp._id === u.id,
          );
          if (!champion) return null;

          const items = itemList.filter((item) =>
            u.itemIds.includes(item.riotId ?? ''),
          );

          return {
            champion: convertToChampDetail(champion),
            star: u.star,
            items: items.map((item) => convertToItemDTO(item)),
          };
        })
        .filter((u) => u !== null),
    };
  }
}

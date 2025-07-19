import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Match, MatchDocument } from './match.schema';
import { FilterQuery, Model } from 'mongoose';
import { MatchParticipantService } from './participant/match-participant.service';
import { RiotService } from 'src/riot/riot.service';
import { ERiotQueueIdMap, ERiotRegion } from 'src/riot/riot.enum';
import { wait } from 'src/lib/util/common.util';
import { TacticianService } from 'src/tactician/tactician.service';
import { getTacticianIconUrl } from 'src/lib/util/riot.util';

@Injectable()
export class MatchService {
  constructor(
    @InjectModel(Match.name) private model: Model<Match>,
    private participantService: MatchParticipantService,
    private riotService: RiotService,
    private tacticianService: TacticianService,
  ) {}

  async count(filter: FilterQuery<MatchDocument>) {
    return this.model.countDocuments(filter);
  }

  async refreshMatchByPuuid(puuid: string, recentGameTs?: number | null) {
    const tacticians = await this.tacticianService.findAll();

    // db에 저장된 마지막 게임의 다음 초를 라이엇에 start seconds로 전달해서 fetch.
    let endSeconds = recentGameTs
      ? Math.ceil(recentGameTs / 1000) - 1
      : undefined;

    const ids: string[] = [];

    const limit = 200;
    let start = 0;
    while (true) {
      const matchIds = await this.riotService.getMatchIdsByPuuid(
        puuid,
        ERiotRegion.ASIA,
        {
          endSeconds,
          count: limit,
          start,
        },
      );
      if (!matchIds) break;

      ids.push(...matchIds);
      if (matchIds.length < limit) break;

      start += limit;
    }

    let lastMatchTs = 0;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const match = await this.riotService.getMatchById(id, ERiotRegion.ASIA);
      if (!match) continue;
      if (i === 0) lastMatchTs = match.info.game_datetime;

      const participants = match.info.participants.map((participant) => ({
        matchId: id,
        puuid: participant.puuid,
        match: id,
      }));

      await this.participantService.upsertMany(participants);

      const creating = new this.model({
        queueType: ERiotQueueIdMap[match.info.queue_id],
        ts: match.info.game_datetime,
        gameLength: Math.ceil(match.info.game_length),
        season: match.info.tft_set_number,

        participants: match.info.participants.map((p) => {
          const tactician = tacticians.find(
            (t) => t._id === p.companion.item_ID,
          );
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
              url: getTacticianIconUrl(tactician?.imgPath ?? ''),
            },
            traits: p.traits
              .filter((t) => t.tier_current > 0)
              .map((t) => {
                return {
                  id: t.name,
                  cntUnit: t.num_units,
                  activeLevel: t.tier_current,
                  colorNum: t.style,
                };
              }),
            units: p.units.map((u) => {
              return {
                id: u.character_id,
                items: u.itemNames,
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

      await wait(1000);
    }

    return { lastMatchTs };
  }
}

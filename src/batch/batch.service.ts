import { Injectable, Logger } from '@nestjs/common';
import { Cron, Timeout } from '@nestjs/schedule';
import { ChampService } from 'src/champ/champ.service';
import { EItemKind } from 'src/item/item.enum';
import { ItemService } from 'src/item/item.service';
import { formatDate } from 'src/lib/util/date.util';
import { Ranking } from 'src/ranking/ranking.schema';
import { RankingService } from 'src/ranking/ranking.service';
import {
  RiotLeagueEntryDTO,
  RiotLeagueItemDTO,
} from 'src/riot/dtos/riot.league.dto';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotTier,
  ERiotTierRest,
  ERiotTierTop,
} from 'src/riot/riot.enum';
import { RiotService } from 'src/riot/riot.service';
import { SettingService } from 'src/setting/setting.service';
import { TierHistoryService } from 'src/summoner/tier-history/tier-history.service';
import { Summoner } from 'src/summoner/summoner.schema';
import { SummonerService } from 'src/summoner/summoner.service';
import { TacticianService } from 'src/tactician/tactician.service';
import { TraitService } from 'src/trait/trait.service';
import { AugmentService } from 'src/augment/augment.service';
import { VersionService } from 'src/version/version.service';
import { timeout } from 'rxjs';
import {
  getAugmentIconUrl,
  getTacticianIconUrl,
  getTraitIconUrl,
} from 'src/lib/util/riot.util';
import { Item } from 'src/item/item.schema';
import { Augment } from 'src/augment/augment.schema';
import { EAugmentColor } from 'src/augment/augment.enum';

@Injectable()
export class BatchService {
  private readonly logger = new Logger(BatchService.name);

  constructor(
    private readonly riotService: RiotService,
    private readonly tacticianService: TacticianService,
    private readonly traitService: TraitService,
    private readonly settingService: SettingService,
    private readonly champService: ChampService,
    private readonly itemService: ItemService,
    private readonly rankingService: RankingService,
    private readonly augmentService: AugmentService,
    private readonly versionService: VersionService,
  ) {}

  // // tft 버전 세팅
  // @Timeout(100)
  // async setTftVersion() {
  //   const setting = await this.settingService.getSetting();
  //   if (setting) {
  //     this.riotService.setCurrentTftVersion(setting.currentTftVersion);
  //     return;
  //   }

  //   // setting 없으면 버전 가져와서 insert
  //   const latestTftVersion = await this.riotService.getLatestTftVersion();
  //   if (!latestTftVersion) return;

  //   this.riotService.setCurrentTftVersion(latestTftVersion);
  //   await this.settingService.setSetting(latestTftVersion);
  // }

  // DB에 tacticion 세팅
  // @Timeout(3000)
  async updateTactician(gameVersion: string, ddragonVersion: string) {
    const isExist = await this.tacticianService.checkTactician(gameVersion);
    if (isExist) {
      this.logger.verbose(
        `[Tactician] ${ddragonVersion} tactician 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const tacticianList =
      await this.riotService.getTacticianFromDdragon(ddragonVersion);
    if (!tacticianList) return;

    const tacticians = tacticianList.map((t) => ({
      riotId: Number(t.id),
      tier: Number(t.tier),
      name: t.name,
      nameKo: t.name,
      url: getTacticianIconUrl(t.image.full, gameVersion),
      gameVersion,
    }));

    await this.tacticianService.upsertTacticians(tacticians);

    this.logger.verbose(`[Tactician] ${ddragonVersion} tactician 세팅 완료`);
  }

  // DB에 augment 세팅
  // @Timeout(2000)
  async updateAugment(gameVersion: string, ddragonVersion: string) {
    const isExist = await this.augmentService.checkAugment(gameVersion);
    if (isExist) {
      this.logger.verbose(
        `[Augment] ${ddragonVersion} augment 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const augmentList =
      await this.riotService.getAugmentFromDdragon(ddragonVersion);
    if (!augmentList) return;

    const lastAugments: Record<string, Augment> =
      await this.augmentService.getLastVersionAugments();

    const augments = augmentList.map((t) => ({
      riotId: t.id,
      gameVersion,
      name: t.name,
      description: t.description,
      url: getAugmentIconUrl(t.image.full, gameVersion),
      color: lastAugments[t.id]?.color ?? EAugmentColor.SILVER,
      active: lastAugments[t.id]?.active ?? true,
    }));

    await this.augmentService.upsertAugments(augments);

    this.logger.verbose(`[Augment] ${ddragonVersion} augment 세팅 완료`);
  }

  // DB에 trait 세팅
  // @Timeout(3000)
  async updateTrait(gameVersion: string, ddragonVersion: string) {
    const isExist = await this.traitService.checkTrait(gameVersion);
    if (isExist) {
      this.logger.verbose(
        `[Trait] ${ddragonVersion}버전 trait 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const previousVersionTraits =
      await this.traitService.getLastVersionTraits();

    const traitList =
      await this.riotService.getTraitFromDdragon(ddragonVersion);
    if (!traitList) return;

    const ts = Date.now();
    const traits = traitList.map((t) => ({
      riotId: t.id,
      gameVersion,
      name: t.name,
      nameKo: t.name,
      url: getTraitIconUrl(t.image.full, gameVersion),
      descriptions: previousVersionTraits[t.id]?.descriptions ?? [],
      effects: previousVersionTraits[t.id]?.effects ?? [],
      championIds: previousVersionTraits[t.id]?.championIds ?? [],
      ts,
    }));

    await this.traitService.upsertTraits(traits);

    this.logger.verbose(`[Trait] ${ddragonVersion}버전 trait 세팅 완료`);
  }

  // DB에 champion 세팅. 시즌 새로 나오면 수동으로 실행.
  // @Timeout(3000)
  async updateChamp(season: number) {
    const latestGameVersion =
      await this.versionService.getLastVersionBySeason(season);
    if (!latestGameVersion) {
      this.logger.verbose(
        `[Champ] ${season}시즌이 세팅된 버전이 없으므로 작업 중단`,
      );
      return;
    }

    const isExist = await this.champService.checkChamp(season);
    if (isExist) {
      this.logger.verbose(
        `[Champ] ${season}시즌 챔피언 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const champList = await this.riotService.getChampFromDdragon(
      latestGameVersion + '.1',
    );
    if (!champList) return;

    const ts = Date.now();
    const notRealChampFilters = ['NPC', 'Summon'];
    const champs = champList.map((c) => {
      const seasonFromId = Number(c.id.split('_')[0].replace('TFT', ''));
      const isRealChamp = !!notRealChampFilters.find((f) => c.id.includes(f))
        ? false
        : isNaN(seasonFromId)
          ? false
          : true;
      return {
        _id: c.id,
        ver: latestGameVersion,
        name: c.name,
        nameKo: c.name,
        tier: c.tier,
        originalImgPath: c.image.full,
        season: isNaN(seasonFromId) ? 0 : seasonFromId,
        isRealChamp,
        ts,
        active: false,
      };
    });

    await this.champService.upsertChamps(champs);

    this.logger.verbose(`[Champ] ${season} champ 세팅 완료`);
  }

  // DB에 item 세팅
  // @Timeout(3000)
  async updateItem(gameVersion: string, ddragonVersion: string) {
    const isExist = await this.itemService.checkItem(gameVersion);
    if (isExist) {
      this.logger.verbose(
        `[Item] ${ddragonVersion}버전 아이템 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    this.logger.verbose(`[Item] ${ddragonVersion}버전 아이템 세팅 시작`);

    let lastItems: Record<string, Item> = {};
    const already = await this.itemService.getVersionItems(gameVersion);
    if (already) lastItems = already;
    else {
      lastItems = await this.itemService.getLastVersionItems();
    }

    const itemList = await this.riotService.getItemFromDdragon(ddragonVersion);
    if (!itemList) return;

    const ts = Date.now();
    const items = itemList.map((c) => {
      const lastVersionItem = lastItems[c.id];

      let kind: EItemKind;
      if (lastVersionItem) kind = lastVersionItem.kind;
      else {
        if (c.name.endsWith('상징')) kind = EItemKind.SYMBOL;
        else kind = EItemKind.UNKNOWN;
      }

      return {
        riotId: c.id,
        gameVersion,
        kind,
        name: c.name,
        nameKo: c.name,
        originalImgPath: c.image.full,
        ts,
        descriptions: lastVersionItem?.descriptions ?? [],
        effects: lastVersionItem?.effects ?? [],
        subItemRiotIds: lastVersionItem?.subItemRiotIds ?? [],
      };
    });

    await this.itemService.upsertItems(items);

    this.logger.verbose(`[Item] ${ddragonVersion} item 세팅 완료`);
  }

  // 매시 1분,31분 10초마다 새버전 감지 -> gameVersion, ddragonVersion 업데이트 후 데이터 fetch.
  @Cron('10 1/30 * * * *')
  async refreshVersion() {
    const lastVersions = await this.versionService.getLastVersions(3);
    const lastVersion = lastVersions[0];
    // 이미 게임버전이 지정되어있으면 종료
    if (lastVersion?.gameVersion) return;

    // 게임버전이 지정된 마지막 버전 (예시: 15.14가 릴리즈될 상황에서 15.13를 찾음. 15.14가 지정된 version은 아직 없음)
    const lastVersionWithGameVersion = lastVersions.find((v) => v.gameVersion);
    if (!lastVersionWithGameVersion?.gameVersion) return;

    const lastestDDragonVersions =
      await this.riotService.getLatestTftVersion(3);
    if (!lastestDDragonVersions) return;

    // 현재 반영된 최신 gameVersion에 해당하는 ddragon version index
    const idx = lastestDDragonVersions.findIndex(
      (v) => v === lastVersionWithGameVersion.gameVersion + '.1',
    );
    // 그 index에 해당하는 ddragon version이 최신버전일 경우 종료
    /**
     * 예시: versions = ['15.14 (아직 지정', '15.13'], ddragon versions = ['15.13'] 인 경우 종료
     */
    if (idx === 0 || idx === -1) return;

    // gameVersion이 지정되지 않은 version이 등록됨 + 최신 ddragon version이 릴리즈됨 -> 해당 version에 gameVersion, ddragon version 업데이트.
    const gameVersion = lastestDDragonVersions[0]
      .split('.')
      .slice(0, 2)
      .join('.');
    const ddragonVersion = lastestDDragonVersions[0];
    await this.versionService.updateById(lastVersionWithGameVersion._id, {
      gameVersion,
      ddragonVersion,
    });

    // tactician, item, trait, augment 업데이트

    await this.updateItem(gameVersion, ddragonVersion);
    await this.updateTrait(gameVersion, ddragonVersion);
    await this.updateTactician(gameVersion, ddragonVersion);
    await this.updateAugment(gameVersion, ddragonVersion);

    // 다 update하면 patchversion에도 ddragonVersion 저장
    await this.versionService.updateById(lastVersion._id, {
      ddragonVersion: ddragonVersion,
    });
  }

  // 전 티어 구간 유저 정보 최신화
  // @Timeout(2000)
  @Cron('0 30 2 * * *')
  async refreshAllLeagueInfo() {
    const startTime = Date.now();
    this.logger.debug('랭킹 업데이트 시작');
    await this.rankingService.flushRankingsByQueue(ERiotQueueType.TFT);
    await this.rankingService.flushRankingsByQueue(ERiotQueueType.DOUBLE);
    const endTime = Date.now();
    await this.settingService.setRankingUpdatedTs();
    this.logger.debug(
      `[League] 랭킹 업데이트 완료. 소요시간: ${endTime - startTime}ms`,
    );
  }
}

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
  ) {}

  // tft 버전 세팅
  @Timeout(100)
  async setTftVersion() {
    const setting = await this.settingService.getSetting();
    if (setting) {
      this.riotService.setCurrentTftVersion(setting.currentTftVersion);
      return;
    }

    // setting 없으면 버전 가져와서 insert
    const latestTftVersion = await this.riotService.getLatestTftVersion();
    if (!latestTftVersion) return;

    this.riotService.setCurrentTftVersion(latestTftVersion);
    await this.settingService.setSetting(latestTftVersion);
  }

  // DB에 tacticion 세팅
  // @Timeout(3000)
  async updateTactician() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;

    const isExist = await this.tacticianService.checkTactician(ver);
    if (isExist) {
      this.logger.verbose(
        `[Tactician] ${ver} tactician 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const tacticianList = await this.riotService.getTacticianFromDdragon(ver);
    if (!tacticianList) return;

    const ts = Date.now();
    const tacticians = tacticianList.map((t) => ({
      _id: Number(t.id),
      ver,
      name: t.name,
      nameKo: t.name,
      imgPath: t.image.full,
      ts,
    }));

    await this.tacticianService.upsertTacticians(tacticians);

    this.logger.verbose(`[Tactician] ${ver} tactician 세팅 완료`);
  }

  // DB에 augment 세팅
  // @Timeout(2000)
  async updateAugment() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;

    const isExist = await this.augmentService.checkAugment(ver);
    if (isExist) {
      this.logger.verbose(
        `[Augment] ${ver} augment 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const augmentList = await this.riotService.getAugmentFromDdragon(ver);
    if (!augmentList) return;

    const augments = augmentList.map((t) => ({
      id: t.id,
      ver,
      name: t.name,
      description: t.description,
      imgPath: t.image.full,
    }));

    await this.augmentService.insertAugments(augments);

    this.logger.verbose(`[Augment] ${ver} augment 세팅 완료`);
  }

  // DB에 trait 세팅
  // @Timeout(3000)
  async updateTrait() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;

    const isExist = await this.traitService.checkTrait(ver);
    if (isExist) {
      this.logger.verbose(
        `[Trait] ${ver} trait 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const traitList = await this.riotService.getTraitFromDdragon(ver);
    if (!traitList) return;

    const ts = Date.now();
    const traits = traitList.map((t) => ({
      _id: t.id,
      ver,
      name: t.name,
      nameKo: t.name,
      imgPath: t.image.full,
      ts,
    }));

    await this.traitService.upsertTraits(traits);

    this.logger.verbose(`[Trait] ${ver} trait 세팅 완료`);
  }

  // DB에 champion 세팅
  // @Timeout(3000)
  async updateChamp() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;
    const season = 14;

    const isExist = await this.champService.checkChamp(season);
    if (isExist) {
      this.logger.verbose(
        `[Champ] ${season}시즌 챔피언 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const champList = await this.riotService.getChampFromDdragon(ver);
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
        ver,
        name: c.name,
        nameKo: c.name,
        tier: c.tier,
        originalImgPath: c.image.full,
        season: isNaN(seasonFromId) ? 0 : seasonFromId,
        isRealChamp,
        ts,
        active: isRealChamp,
      };
    });

    await this.champService.upsertChamps(champs);

    this.logger.verbose(`[Champ] ${ver} champ 세팅 완료`);
  }

  // DB에 item 세팅
  // @Timeout(3000)
  async updateItem() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;

    const isExist = await this.itemService.checkItem(ver);
    if (isExist) {
      this.logger.verbose(
        `[Item] ${ver}버전 아이템 이미 세팅되어 있으므로 작업 중단`,
      );
      return;
    }

    const itemList = await this.riotService.getItemFromDdragon(ver);
    if (!itemList) return;

    const ts = Date.now();
    const items = itemList.map((c) => {
      const seasonFromId = Number(c.id.split('_')[0].replace('TFT', ''));
      let kind: EItemKind = EItemKind.UNKNOWN;
      if (c.name.endsWith('상징')) kind = EItemKind.SYMBOL;

      return {
        id: c.id,
        ver,
        kind,
        name: c.name,
        nameKo: c.name,
        originalImgPath: c.image.full,
        season: isNaN(seasonFromId) ? 0 : seasonFromId,
        ts,
      };
    });

    await this.itemService.insertMany(items);

    this.logger.verbose(`[Item] ${ver} item 세팅 완료`);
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

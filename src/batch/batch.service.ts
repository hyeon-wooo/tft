import { Injectable, Logger } from '@nestjs/common';
import { Timeout } from '@nestjs/schedule';
import { RiotService } from 'src/riot/riot.service';
import { SettingService } from 'src/setting/setting.service';
import { TacticianService } from 'src/tactician/tactician.service';

@Injectable()
export class BatchService {
  private readonly logger = new Logger(BatchService.name);

  constructor(
    private readonly riotService: RiotService,
    private readonly tacticianService: TacticianService,
    private readonly settingService: SettingService,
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
  @Timeout(3000)
  async updateTactician() {
    const setting = await this.settingService.getSetting();
    if (!setting) return;

    const ver = setting.currentTftVersion;

    const isExist = await this.tacticianService.checkTactician(ver);
    if (isExist) return;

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
}

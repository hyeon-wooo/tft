# Bros.gg API

## 용어

- summoner (소환사): riot 계정의 한 유저. 한 라이엇 계정 안에서 lol용, tft용 등으로 세부계정이 나뉜다고 보고, 각 세부계정을 일컫는 용어.
- set: 시즌. 버전명의 메이저를 따르는 시즌명칭이 있고, 라이엇에서 사용하는 set라는 시즌명도 있음. api에서는 set넘버를 줌.
- companion=tactician: 꼬마 전설이. 게임 보드 위에서 유저를 대표해서 돌아다니는 시각적 아바타.
- trait: 특성=시너지

## 랭킹

- 주기적으로 모든 티어 순위 새로 저장 (이 때 각 소환사의 랭크성적을 줌)
- 랭겜, 더블업, 초고속 각각 가져와서 summoner, leagueentry에 upsert
- 랭킹정보 가져온 후 각 소환사의 lp, tier, division은 db에 날짜와 함께 누적시켜야함 (티어그래프 구현하려면 필요함). 날짜별로 마지막 하나만 있으면됨.
- 조회 시 summoner collection에서 order by lp desc + tier 필터해서 제공.

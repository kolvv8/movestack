/** Key Value 키 이름 (모든 키에 만료 시간을 둔다: render.yaml maxmemoryPolicy volatile-lru) */
export const keys = {
  /** 주간 전체 랭킹 정렬 (점수 = 그 주 곡별 최고 점수 합) */
  week: (w: string) => `rank:week:${w}`,
  /** 주간 랭킹을 Postgres에서 다시 만들었다는 표시 (빈 주와 비워진 Key Value를 구분) */
  weekBuilt: (w: string) => `rank:week:${w}:built`,
};

/** 주간 랭킹은 3주 동안 둔다 (지난주와 비교한 순위 변화를 보여 주려고) */
export const WEEK_TTL_S = 21 * 24 * 3600;

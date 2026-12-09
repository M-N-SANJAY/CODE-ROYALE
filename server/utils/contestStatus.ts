export type ContestStatus = 'UPCOMING' | 'LIVE' | 'ENDED';

export function computeContestStatus(params: {
  startTime: string;
  endTime: string;
  statusOverride?: string | null;
}): ContestStatus {
  if (
    params.statusOverride === 'UPCOMING' ||
    params.statusOverride === 'LIVE' ||
    params.statusOverride === 'ENDED'
  ) {
    return params.statusOverride;
  }

  const now = Date.now();
  const start = new Date(params.startTime).getTime();
  const end = new Date(params.endTime).getTime();

  if (Number.isFinite(start) && now < start) return 'UPCOMING';
  if (Number.isFinite(end) && now >= end) return 'ENDED';
  return 'LIVE';
}

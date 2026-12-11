type TikTokQueue = {
  page: () => void;
  track: (event: string, params?: Record<string, unknown>) => void;
};

const getTtq = (): TikTokQueue | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { ttq?: TikTokQueue }).ttq;

export const ttqPage = () => {
  try {
    getTtq()?.page();
  } catch {
    /* tracking must never break the shop */
  }
};

export const ttqTrack = (event: string, params?: Record<string, unknown>) => {
  try {
    getTtq()?.track(event, params);
  } catch {
    /* tracking must never break the shop */
  }
};

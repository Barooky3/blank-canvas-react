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

type TrackedLine = { id?: string; name: string; price?: number; quantity?: number };

const toContents = (lines: TrackedLine[]) =>
  lines
    .filter((l) => (l.price ?? 0) > 0)
    .map((l) => ({
      content_id: l.id || l.name,
      content_name: l.name,
      content_type: 'product',
      quantity: l.quantity ?? 1,
      price: l.price ?? 0,
    }));

export const ttqCheckoutEvent = (
  event: 'InitiateCheckout' | 'AddPaymentInfo',
  lines: TrackedLine[],
  value: number,
) => {
  ttqTrack(event, { contents: toContents(lines), content_type: 'product', value, currency: 'EUR' });
};

export const ttqOrderPlaced = (ctx: { cartItems?: TrackedLine[]; totalAmount?: string | number } | null) => {
  const params = {
    contents: toContents(ctx?.cartItems || []),
    content_type: 'product',
    value: Number(ctx?.totalAmount) || 0,
    currency: 'EUR',
  };
  ttqTrack('PlaceAnOrder', params);
  ttqTrack('CompletePayment', params);
};

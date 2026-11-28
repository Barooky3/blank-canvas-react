import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const cache: Record<string, string> = {};
let fetchPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((fn) => fn());

// faq_overrides is not in the generated Supabase types yet.
const table = () => (supabase as any).from('faq_overrides');

const fetchAllFaqOverrides = () => {
  if (fetchPromise) return fetchPromise;
  fetchPromise = (async () => {
    const { data, error } = await table().select('key, content');
    if (error) {
      console.error('Failed to load FAQ overrides:', error);
      fetchPromise = null;
      return;
    }
    (data ?? []).forEach((row: { key: string; content: string }) => {
      cache[row.key] = row.content;
    });
    notify();
  })();
  return fetchPromise;
};

export const saveFaqOverride = async (key: string, content: string, defaultText: string) => {
  const trimmed = content.trim();
  if (!trimmed || trimmed === defaultText.trim()) {
    const { error } = await table().delete().eq('key', key);
    if (error) throw error;
    delete cache[key];
  } else {
    const { error } = await table().upsert({ key, content: trimmed }, { onConflict: 'key' });
    if (error) throw error;
    cache[key] = trimmed;
  }
  notify();
};

export const useFaqText = (key: string, defaultText: string) => {
  const [, setTick] = useState(0);
  useEffect(() => {
    fetchAllFaqOverrides();
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return cache[key] ?? defaultText;
};

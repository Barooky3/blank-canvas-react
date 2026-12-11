import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ttqPage } from '@/lib/tiktok';

export const TikTokPageTracker = () => {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    // The pixel snippet in index.html already records the initial page view.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (pathname.startsWith('/admin')) return;
    ttqPage();
  }, [pathname]);

  return null;
};

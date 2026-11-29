'use client';

import { useEffect, useRef } from 'react';
import { defaultSettings, useSettingsStore } from '@/store/settings-store';
import { FONT_SIZE_CLASSES, FONT_SIZE_STORAGE_KEY } from '@/lib/font-size';

export function FontSizeManager() {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useRef(false);

  useEffect(() => {
    // Until the saved settings have loaded the store only holds defaults;
    // applying those would resize the page twice (default, then saved).
    if (settings !== defaultSettings) loaded.current = true;
    if (!loaded.current) return;

    const root = document.documentElement;
    const next = `font-${settings.fontSize}`;
    for (const name of FONT_SIZE_CLASSES) {
      if (name !== next) root.classList.remove(name);
    }
    root.classList.add(next);
    try {
      localStorage.setItem(FONT_SIZE_STORAGE_KEY, settings.fontSize);
    } catch {
      // Storage can be unavailable (private mode); the size still applies for this visit.
    }
  }, [settings]);

  return null;
}

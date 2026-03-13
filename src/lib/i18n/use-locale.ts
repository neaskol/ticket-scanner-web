"use client";

import { useState, useEffect, useCallback } from "react";
import { t as translate, getLocaleFromStorage, setLocaleToStorage, type Locale } from "./index";

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>("fr");

  useEffect(() => {
    setLocaleState(getLocaleFromStorage());
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    setLocaleToStorage(newLocale);
  }, []);

  const t = useCallback(
    (key: string) => translate(key, locale),
    [locale]
  );

  return { locale, setLocale, t };
}

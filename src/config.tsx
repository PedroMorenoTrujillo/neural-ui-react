'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type NeuralConfig = {
  locale?: string;
  timeZone?: string;
  /** Initial instant, in milliseconds since the Unix epoch. Serializable across SSR. */
  now?: number;
};

const Config = createContext<NeuralConfig>({});
export function useNeuralConfig() {
  return useContext(Config);
}
export function NeuralProvider({
  locale,
  timeZone,
  now,
  children,
}: NeuralConfig & { children: ReactNode }) {
  const parent = useNeuralConfig();
  const config = useMemo(
    () => ({
      locale: locale ?? parent.locale,
      timeZone: timeZone ?? parent.timeZone,
      now: now ?? parent.now,
    }),
    [parent, locale, timeZone, now],
  );
  return <Config.Provider value={config}>{children}</Config.Provider>;
}

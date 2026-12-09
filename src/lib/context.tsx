"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Engine } from "./engine";
import type { Copy, Lang } from "@/content/copy";

export const EngineContext = createContext<Engine | null>(null);

export function useEngine() {
  const engine = useContext(EngineContext);
  if (!engine) throw new Error("useEngine must be used inside the Experience");
  return engine;
}

/** Nearest chapter index; re-renders only when it changes. */
export function useActiveIndex() {
  const engine = useEngine();
  const [index, setIndex] = useState(engine.currentIndex);
  useEffect(() => engine.onIndex(setIndex), [engine]);
  return index;
}

interface LangValue {
  lang: Lang;
  copy: Copy;
  rtl: boolean;
  setLang: (lang: Lang) => void;
}

export const LangContext = createContext<LangValue | null>(null);

export function useLang() {
  const v = useContext(LangContext);
  if (!v) throw new Error("useLang must be used inside the Experience");
  return v;
}

export const useCopy = () => useLang().copy;

export const ChapterActiveContext = createContext(false);
export const useChapterActive = () => useContext(ChapterActiveContext);

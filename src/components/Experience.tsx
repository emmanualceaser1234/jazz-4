"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Engine } from "@/lib/engine";
import { EngineContext, LangContext } from "@/lib/context";
import { COPY, type Lang } from "@/content/copy";
import { CHAPTER_COUNT } from "@/content/site";
import { Background } from "./Background";
import { Cursor } from "./Cursor";
import { Loader } from "./Loader";
import { Hud } from "./Hud";
import { Orb } from "./ui/Visuals";
import { Hero } from "./chapters/Hero";
import { MayaOpener } from "./chapters/MayaOpener";
import { MayaDraft } from "./chapters/MayaDraft";
import { Everyone } from "./chapters/Everyone";
import { HowItWorks } from "./chapters/HowItWorks";
import { Discover } from "./chapters/Discover";
import { Nearby } from "./chapters/Nearby";
import { ChatPlans } from "./chapters/ChatPlans";
import { Safety } from "./chapters/Safety";
import { Personalise } from "./chapters/Personalise";
import { Outro } from "./chapters/Outro";

export default function Experience({ initialLang = "en" }: { initialLang?: Lang }) {
  const engine = useMemo(() => new Engine(CHAPTER_COUNT), []);
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [ready, setReady] = useState(false);
  const curtain = useRef<HTMLDivElement>(null);
  const switching = useRef(false);

  useEffect(() => {
    engine.mount();
    return () => engine.destroy();
  }, [engine]);

  // The page decides the language (/ is English, /ar is Arabic, both server-rendered).
  // On the English page, ?lang=ar or a previous choice of Arabic still switches over.
  useEffect(() => {
    if (initialLang !== "en") return;
    const q = new URLSearchParams(window.location.search).get("lang");
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("jazz-lang");
    } catch {}
    if (q === "ar" || (q !== "en" && stored === "ar")) setLangState("ar");
  }, [initialLang]);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem("jazz-lang", lang);
    } catch {}
    // keep the address in step with the language, so a shared or reloaded link opens the same version
    const path = lang === "ar" ? "/ar" : "/";
    if (window.location.pathname !== path) window.history.replaceState(window.history.state, "", path + window.location.hash);
  }, [lang]);

  // Pointer parallax. Only the .par layers of the chapter on screen move, and their translate is
  // written directly: a CSS variable on <html> made the browser restyle the whole page every frame.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = { x: 0, y: 0 };
    let layers: { el: HTMLElement; depth: number }[] = [];
    const apply = () => {
      for (const { el, depth } of layers) {
        el.style.translate = `${(state.x * depth).toFixed(2)}px ${(state.y * depth).toFixed(2)}px`;
      }
    };
    const collect = (i: number) => {
      const host = document.querySelector(`[data-chapter="${i}"]`);
      layers = host
        ? Array.from(host.querySelectorAll<HTMLElement>(".par"), (el) => ({
            el,
            depth: parseFloat(getComputedStyle(el).getPropertyValue("--depth")) || 12,
          }))
        : [];
      apply();
    };
    const xTo = gsap.quickTo(state, "x", { duration: 1.1, ease: "power3.out", onUpdate: apply });
    const yTo = gsap.quickTo(state, "y", { duration: 1.1, ease: "power3.out", onUpdate: apply });
    const move = (e: PointerEvent) => {
      xTo((e.clientX / window.innerWidth) * 2 - 1);
      yTo((e.clientY / window.innerHeight) * 2 - 1);
    };
    const offIndex = engine.onIndex(collect);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      offIndex();
      window.removeEventListener("pointermove", move);
      gsap.killTweensOf(state);
    };
  }, [engine, lang]);

  const setLang = useCallback(
    (l: Lang) => {
      if (switching.current || l === lang) return;
      const el = curtain.current;
      if (!el) return setLangState(l);
      switching.current = true;
      engine.hold = true;
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "expo.inOut" })
        .add(() => setLangState(l))
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: "expo.inOut" }, "+=0.3")
        .set(el, { visibility: "hidden" })
        .add(() => {
          switching.current = false;
          engine.hold = false;
        });
    },
    [engine, lang]
  );

  const langValue = useMemo(() => ({ lang, copy: COPY[lang], rtl: lang === "ar", setLang }), [lang, setLang]);

  return (
    <EngineContext.Provider value={engine}>
      <LangContext.Provider value={langValue}>
        {/* display: contents keeps layout untouched; lang/dir make the server HTML correct per language */}
        <div className="app" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} style={{ display: "contents" }}>
        <Background />
        <main className="stage" key={lang}>
          <Hero />
          <MayaOpener />
          <MayaDraft />
          <Everyone />
          <HowItWorks />
          <Discover />
          <Nearby />
          <ChatPlans />
          <Safety />
          <Personalise />
          <Outro />
        </main>
        <Hud ready={ready} />
        <Loader onReveal={() => {
          engine.playIntro();
          setReady(true);
        }} onDone={() => {}} />
        <div ref={curtain} className="curtain" aria-hidden>
          <Orb size={70} talking />
          <span>{COPY[lang === "en" ? "ar" : "en"].langName}</span>
        </div>
        <Cursor />
        </div>
      </LangContext.Provider>
    </EngineContext.Provider>
  );
}

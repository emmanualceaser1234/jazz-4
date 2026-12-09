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

export default function Experience() {
  const engine = useMemo(() => new Engine(CHAPTER_COUNT), []);
  const [lang, setLangState] = useState<Lang>("en");
  const [ready, setReady] = useState(false);
  const curtain = useRef<HTMLDivElement>(null);
  const switching = useRef(false);

  useEffect(() => {
    engine.mount();
    return () => engine.destroy();
  }, [engine]);

  // language from ?lang=ar or a previous visit
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lang");
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("jazz-lang");
    } catch {}
    const l = q === "ar" || q === "en" ? q : stored === "ar" ? "ar" : null;
    if (l) setLangState(l);
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem("jazz-lang", lang);
    } catch {}
  }, [lang]);

  // pointer position for parallax layers (--mx / --my from -1 to 1)
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const state = { x: 0, y: 0 };
    const apply = () => {
      root.style.setProperty("--mx", state.x.toFixed(4));
      root.style.setProperty("--my", state.y.toFixed(4));
    };
    const xTo = gsap.quickTo(state, "x", { duration: 1.1, ease: "power3.out", onUpdate: apply });
    const yTo = gsap.quickTo(state, "y", { duration: 1.1, ease: "power3.out", onUpdate: apply });
    const move = (e: PointerEvent) => {
      xTo((e.clientX / window.innerWidth) * 2 - 1);
      yTo((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const setLang = useCallback(
    (l: Lang) => {
      if (switching.current || l === lang) return;
      const el = curtain.current;
      if (!el) return setLangState(l);
      switching.current = true;
      const wasLocked = engine.locked;
      engine.locked = true;
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "expo.inOut" })
        .add(() => setLangState(l))
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: "expo.inOut" }, "+=0.3")
        .set(el, { visibility: "hidden" })
        .add(() => {
          switching.current = false;
          engine.locked = wasLocked;
        });
    },
    [engine, lang]
  );

  const langValue = useMemo(() => ({ lang, copy: COPY[lang], rtl: lang === "ar", setLang }), [lang, setLang]);

  return (
    <EngineContext.Provider value={engine}>
      <LangContext.Provider value={langValue}>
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
      </LangContext.Provider>
    </EngineContext.Provider>
  );
}

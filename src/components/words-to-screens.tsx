"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { type Tone, tones } from "@/lib/tone";
import { ArrowIcon, PauseIcon, PlayIcon, WeatherIcon } from "./icons";

const SECONDS_PER_SCENE = 7;

/** Titles of the projects behind the examples, by slug. An example without its project has no link. */
type Props = { titles: Record<string, string> };

/**
 * The headline made real: something a person says becomes a screen that answers it.
 * All examples are in the page from the start. They change on their own until
 * someone touches one, and never for people who prefer less motion.
 */
export function WordsToScreens({ titles }: Props) {
  const t = useTranslations("demo");
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenes: { slug: string; tone: Tone; quote: string; screen: ReactNode }[] = [
    { slug: "watashi-no-nihongo", tone: "yellow", quote: t("lineQuote"), screen: <StudyLine /> },
    { slug: "mela-shopping", tone: "pink", quote: t("cartQuote"), screen: <Cart /> },
    { slug: "skycast", tone: "sky", quote: t("skyQuote"), screen: <Forecast /> },
  ];
  const count = scenes.length;

  // Start once the page is interactive, unless the visitor asked for less motion.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setPlaying(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const box = root.current?.getBoundingClientRect();
      const inView = box && box.bottom > 0 && box.top < window.innerHeight;
      if (inView && !document.hidden) setActive((index) => (index + 1) % count);
    }, SECONDS_PER_SCENE * 1000);
    return () => clearInterval(timer);
  }, [playing, count]);

  const stop = () => setPlaying(false);

  return (
    <div ref={root} role="group" aria-label={t("label")}>
      <div className="grid grid-cols-1" onPointerDown={stop} onFocus={stop}>
        {scenes.map((scene, index) => (
          <div key={scene.slug} className="scene flex flex-col" data-active={index === active}>
            <p className="bubble relative z-1 self-start rounded-[1.75rem] rounded-bl-md bg-white px-6 py-4 text-lg font-bold text-night">{scene.quote}</p>
            <div className={`screen ${tones[scene.tone]} mt-4 ml-4 flex grow flex-col rounded-[1.75rem] p-5 sm:ml-10 sm:p-7`}>
              {scene.screen}
              {titles[scene.slug] && (
                <Link href={`/projects/${scene.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-3 text-base font-bold underline-offset-4 hover:underline">
                  {t("source", { title: titles[scene.slug] ?? "" })}
                  <ArrowIcon />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1 sm:ml-10">
        {scenes.map((scene, index) => (
          <button
            key={scene.slug}
            type="button"
            aria-pressed={index === active}
            aria-label={t("show", { number: index + 1 })}
            onClick={() => {
              stop();
              setActive(index);
            }}
            className="group grid h-11 cursor-pointer place-items-center px-1"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-control transition-[width] duration-300 group-aria-pressed:w-9 group-aria-pressed:bg-accent" />
          </button>
        ))}
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t("pause") : t("play")} className="grid size-11 cursor-pointer place-items-center">
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <p className="ml-1 text-sm text-muted">{t("hint")}</p>
      </div>
    </div>
  );
}

/** A line of stations with the sign of the chosen one, as on a Japanese platform. */
function StudyLine() {
  const t = useTranslations("demo");
  const stations = [t("kana"), "N5", "N4", "N3", "N2", "N1"];
  const [stop, setStop] = useState(2);
  const previous = stations[stop - 1];
  const next = stations[stop + 1];
  return (
    <>
      <p className="font-bold">{t("lineTitle")}</p>
      <div className="relative mt-3">
        <span aria-hidden className="absolute inset-x-[8.33%] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
        <span
          aria-hidden
          className="absolute top-1/2 left-[8.33%] h-1.5 -translate-y-1/2 rounded-full bg-ink transition-[width] duration-500"
          style={{ width: `${stop * 16.667}%` }}
        />
        <div className="relative grid grid-cols-6">
          {stations.map((station, index) => (
            <button
              key={station}
              type="button"
              aria-pressed={index === stop}
              aria-label={t("station", { name: station })}
              onClick={() => setStop(index)}
              className="group grid h-11 cursor-pointer place-items-center"
            >
              <span
                className={`size-5 rounded-full border-4 border-ink transition-transform duration-300 group-hover:scale-125 group-aria-pressed:scale-150 group-aria-pressed:bg-blue ${index < stop ? "bg-ink" : "bg-bg"}`}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl bg-white text-center">
        <p className="pt-3 pb-1 text-5xl leading-tight font-black sm:text-6xl">{stations[stop]}</p>
        <p className="flex h-9 items-center justify-between bg-blue px-4 text-sm font-bold text-white">
          <span>{previous ?? t("start")}</span>
          <span aria-hidden className="h-full w-9 bg-coral" />
          <span>{next ?? t("end")}</span>
        </p>
        <p aria-live="polite" className="py-2.5 font-bold">
          {next ? t("next", { name: next }) : t("end")}
        </p>
      </div>
    </>
  );
}

const goods = [
  { key: "lotion", price: 1800, color: "#2b37e3" },
  { key: "lipstick", price: 1200, color: "#e0364f" },
] as const;

function Cart() {
  const t = useTranslations("demo");
  const [amounts, setAmounts] = useState<Record<string, number>>({ lotion: 1, lipstick: 2 });
  const total = goods.reduce((sum, { key, price }) => sum + price * (amounts[key] ?? 0), 0);
  const change = (key: string, by: number) => setAmounts((now) => ({ ...now, [key]: Math.min(9, Math.max(0, (now[key] ?? 0) + by)) }));
  const round = "grid size-11 cursor-pointer place-items-center rounded-full bg-bg text-xl font-bold hover:bg-ink hover:text-bg";
  return (
    <>
      <p className="font-bold">{t("cartTitle")}</p>
      <ul className="mt-3 grid gap-2">
        {goods.map(({ key, price, color }) => (
          <li key={key} className="flex items-center gap-1.5 rounded-2xl bg-white p-2 pl-3 sm:gap-3 sm:p-2.5 sm:pl-4">
            <span aria-hidden className="h-10 w-4 shrink-0 rounded-md border-t-12 border-ink" style={{ backgroundColor: color }} />
            <span className="mr-auto pl-1 leading-snug sm:pl-0">
              <span className="block font-bold">{t(key)}</span>
              <span className="text-sm text-muted">¥{price.toLocaleString("en")}</span>
            </span>
            <button type="button" aria-label={t("remove", { name: t(key) })} onClick={() => change(key, -1)} className={round}>
              −
            </button>
            <span className="w-4 text-center font-bold tabular-nums">{amounts[key]}</span>
            <button type="button" aria-label={t("add", { name: t(key) })} onClick={() => change(key, 1)} className={round}>
              +
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-4 flex items-baseline justify-between">
        <span className="font-bold">{t("total")}</span>
        <span className="text-4xl font-black sm:text-5xl">¥{total.toLocaleString("en")}</span>
      </p>
    </>
  );
}

const week = [
  { day: "mon", sky: "sunny", degrees: 24 },
  { day: "tue", sky: "sunny", degrees: 25 },
  { day: "wed", sky: "cloudy", degrees: 22 },
  { day: "thu", sky: "rainy", degrees: 18 },
  { day: "fri", sky: "cloudy", degrees: 21 },
] as const;

function Forecast() {
  const t = useTranslations("demo");
  const [chosen, setChosen] = useState(3);
  const today = week[chosen] ?? week[0];
  return (
    <>
      <p className="font-bold">{t("skyTitle")}</p>
      <div aria-live="polite" className="mt-2 flex items-center justify-between gap-4">
        <p>
          <span className="block text-6xl leading-none font-black">{today.degrees}°</span>
          <span className="mt-3 block text-lg leading-snug font-bold">{today.sky === "rainy" ? t("umbrella") : t("noUmbrella")}</span>
        </p>
        <span className="shrink-0 [&_svg]:size-20 sm:[&_svg]:size-26">
          <WeatherIcon sky={today.sky} size={104} />
        </span>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {week.map(({ day, sky }, index) => (
          <button
            key={day}
            type="button"
            aria-pressed={index === chosen}
            aria-label={`${t(day)} ${t(sky)}`}
            onClick={() => setChosen(index)}
            className="grid cursor-pointer justify-items-center gap-1 rounded-2xl bg-surface py-2.5 text-sm font-bold hover:bg-white aria-pressed:bg-white"
          >
            {t(day)}
            <WeatherIcon sky={sky} size={30} />
          </button>
        ))}
      </div>
    </>
  );
}

"use client";

/* eslint-disable @next/next/no-img-element -- the photographs come from Unsplash, which next/image isn't set up for */
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { IconTrendingUp } from "@tabler/icons-react";

import type { PageDoc } from "@/lib/validations/page";
import { PageCard } from "./PageCard";
import { AddDemo } from "./AddDemo";
import { photo, PHOTOS } from "./photos";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

// What each chapter turns the whole section into as it reaches the middle of the screen:
// the background, the text, the accent words and the line running through it all
const MOODS = [
    { bg: "#fde3ee", ink: "#0b4d2c", accent: "#e0408f", line: "#e0408f" },
    { bg: "#0b4d2c", ink: "#fff7f5", accent: "#f6b5cf", line: "#f6b5cf" },
    { bg: "#e0408f", ink: "#ffffff", accent: "#0b4d2c", line: "#0b4d2c" },
];

// chapter three's example numbers: a photographer's month
const TAPS = [
    { label: "Book a session", taps: 1204 },
    { label: "Wedding portfolio", taps: 862 },
    { label: "Instagram", taps: 431 },
    { label: "Price list", taps: 268 },
];
const SOURCES = [
    { name: "Instagram", share: 58, colour: "bg-pink" },
    { name: "WhatsApp", share: 21, colour: "bg-forest" },
    { name: "QR code", share: 12, colour: "bg-[#f6b5cf]" },
    { name: "Google", share: 9, colour: "bg-[#e6c34d]" },
];

const CARD = "rounded-2xl bg-paper text-ink shadow-[0_2px_6px_rgb(20_20_20/0.06),0_24px_48px_-20px_rgb(20_20_20/0.35)]";

// Three short chapters about using Roselle. The section changes colour as each one takes over,
// a fat line draws itself down through all three as you scroll, and the pieces of each picture
// move at their own speeds (data-speed) so they feel like they're floating at different depths.
export function Chapters({ page, looks }: { page: PageDoc; looks: PageDoc[] }) {
    const ref = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const section = ref.current!;
            const line = section.querySelector("[data-line]");

            // the colour changes happen with or without reduced motion: they're a change of
            // state, just softened when motion is welcome
            const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
            const moodOf = (i: number) => {
                const mood = MOODS[i];
                gsap.to(section, { backgroundColor: mood.bg, color: mood.ink, "--accent": mood.accent, duration: still ? 0 : 0.8, ease: "power2.out", overwrite: "auto" });
                gsap.to(line, { stroke: mood.line, duration: still ? 0 : 0.8, overwrite: "auto" });
            };
            gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((chapter, i) => {
                ScrollTrigger.create({ trigger: chapter, start: "top 50%", end: "bottom 50%", onEnter: () => moodOf(i), onEnterBack: () => moodOf(i) });
            });

            const mm = gsap.matchMedia(ref);
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                // the line draws itself as far down the section as you've scrolled
                gsap.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: section, start: "top 60%", end: "bottom 80%", scrub: 0.5 } });

                // phones and tablets: each chapter's own swoosh draws itself behind its picture
                gsap.utils.toArray<SVGPathElement>("[data-swoosh]").forEach((swoosh) =>
                    gsap.fromTo(swoosh, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: swoosh.closest("[data-chapter]"), start: "top 70%", end: "center 45%", scrub: 0.5 } }),
                );

                // depth: each piece drifts up at its own speed while its chapter passes
                gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((piece) => {
                    gsap.fromTo(
                        piece,
                        { y: 120 * Number(piece.dataset.speed) },
                        { y: -120 * Number(piece.dataset.speed), ease: "none", scrollTrigger: { trigger: piece.closest("[data-chapter]"), start: "top bottom", end: "bottom top", scrub: true } },
                    );
                });

                // chapter two: three looks for one page, fanning out as you scroll
                gsap.utils.toArray<HTMLElement>("[data-fan]").forEach((card, i) => {
                    gsap.fromTo(
                        card,
                        { rotation: 0, x: 0 },
                        // on a phone the fan opens less, so the outer pages stay mostly on screen
                        { rotation: (i - 1) * 9, x: () => (i - 1) * Math.min(140, window.innerWidth * 0.2), ease: "power2.out", invalidateOnRefresh: true, scrollTrigger: { trigger: card.closest("[data-chapter]"), start: "top 70%", end: "center 50%", scrub: 0.6 } },
                    );
                });

                // chapter three: the numbers count up and the chart draws itself
                gsap.utils.toArray<HTMLElement>("[data-count]").forEach((number) => {
                    const target = Number(number.dataset.count);
                    const counter = { value: 0 };
                    gsap.to(counter, {
                        value: target,
                        duration: 2,
                        ease: "power3.out",
                        scrollTrigger: { trigger: number, start: "top 85%" },
                        onUpdate: () => (number.textContent = Math.round(counter.value).toLocaleString("en-US") + (number.dataset.suffix ?? "")),
                    });
                });
                gsap.utils.toArray<HTMLElement>("[data-bar]").forEach((bar) =>
                    gsap.from(bar, { scaleX: 0, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: bar, start: "top 90%" } }),
                );
                gsap.fromTo("[data-chart]", { drawSVG: "0%" }, { drawSVG: "100%", duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: "[data-chart]", start: "top 85%" } });
            });
        },
        { scope: ref },
    );

    return (
        <section ref={ref} id="features" aria-label="How Roselle works" className="relative overflow-hidden [--accent:#e0408f]" style={{ backgroundColor: MOODS[0].bg, color: MOODS[0].ink }}>
            {/* the fat line, behind everything. Its box is drawn at laptop proportions (two columns), so it
                only shows from there up. It runs behind the pictures on the right and only crosses to the
                left in the gaps between chapters (each chapter is 900 of these 2700 units tall), never
                through the words */}
            <svg aria-hidden viewBox="0 0 1440 2700" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full lg:block">
                <path
                    data-line
                    d="M1520 40 C 1200 160, 1000 380, 1120 640 C 1200 820, 600 760, 300 860 C 40 950, 200 1110, 760 1120 C 1250 1130, 1250 1400, 1120 1540 C 1000 1680, 600 1660, 300 1760 C 40 1850, 200 2010, 760 2020 C 1250 2030, 1200 2400, 1520 2650"
                    fill="none"
                    stroke={MOODS[0].line}
                    strokeWidth="46"
                    strokeLinecap="round"
                />
            </svg>

            {/* ---------- 01: adding ---------- */}
            <Chapter number="01" title={["Paste a link.", "That's it."]} body="Drop in any address and Roselle names it, styles it and puts it on your page. Headings, photos, galleries, video and projects work the same way.">
                <AddDemo page={page} />
            </Chapter>

            {/* ---------- 02: making it yours ---------- */}
            <Chapter number="02" title={["Looks like you,", "not a template."]} body="Start from a look that's already finished, then change anything: colours, fonts, buttons, a photo behind it all. One page, a new mood in a tap.">
                <div className="relative mx-auto flex h-[560px] w-full max-w-[560px] items-center justify-center">
                    {looks.slice(0, 3).map((look, i) => (
                        <div key={i} data-fan className="absolute w-[min(260px,48%)] origin-bottom" style={{ zIndex: i === 1 ? 3 : 1 }}>
                            <PageCard page={look} className="h-[480px]" />
                        </div>
                    ))}
                    <img data-speed="1.4" src={photo(PHOTOS.chair.id, 400)} alt="" className="absolute -top-4 right-[2%] z-10 w-[26%] rotate-[7deg] rounded-3xl shadow-lifted" />
                </div>
            </Chapter>

            {/* ---------- 03: seeing what works ---------- */}
            <Chapter number="03" title={["See what", "people tap."]} body="Views, visitors and clicks for every link, with where people came from. Honest numbers, no tracking that follows anyone around.">
                <div className="relative mx-auto h-[660px] w-full max-w-[520px] sm:h-[560px]">
                    {/* the views this month, with the chart drawing itself */}
                    <div data-speed="1.3" className={`${CARD} absolute top-0 right-0 w-[56%] p-5`}>
                        <p className="text-[13px] font-semibold text-ink/55">Page views, this month</p>
                        <p data-count="12480" className="mt-1 font-(family-name:--font-anton) text-4xl text-forest sm:text-5xl">
                            12,480
                        </p>
                        <svg viewBox="0 0 240 70" className="mt-3 w-full">
                            <path data-chart d="M2 62 C 30 58, 44 40, 70 46 S 110 22, 140 30 S 190 6, 238 10" fill="none" stroke="#e0408f" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                    </div>

                    {/* the point of it: which links get tapped, the bars filling in */}
                    <div data-speed="0.6" className={`${CARD} absolute top-[27%] left-0 z-10 w-[86%] p-5 sm:top-[30%] sm:w-[80%]`}>
                        <p className="text-[13px] font-semibold text-ink/55">Taps, this month</p>
                        <ul className="mt-4 space-y-3.5">
                            {TAPS.map((link, i) => (
                                <li key={link.label}>
                                    <div className="flex items-baseline justify-between gap-3 text-[14px]">
                                        <span className="truncate font-semibold">{link.label}</span>
                                        <span data-count={link.taps} className="shrink-0 font-semibold text-forest tabular-nums">
                                            {link.taps.toLocaleString("en-US")}
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-forest/10">
                                        <div data-bar className={`h-full origin-left rounded-full ${i === 0 ? "bg-pink" : "bg-forest"}`} style={{ width: `${(link.taps / TAPS[0].taps) * 100}%` }} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-4 flex items-center gap-2 border-t border-ink/10 pt-3.5 text-[13px] text-ink/60">
                            <IconTrendingUp size={16} className="text-pink" />
                            <span>
                                <span data-count="34" data-suffix="%" className="font-semibold text-forest">
                                    34%
                                </span>{" "}
                                of visitors tap a link
                            </span>
                        </p>
                    </div>

                    {/* where they came from */}
                    <div data-speed="1.8" className={`${CARD} absolute right-0 bottom-0 z-20 w-[88%] p-4 sm:right-[2%] sm:w-[64%]`}>
                        <p className="text-[13px] font-semibold text-ink/55">Where they came from</p>
                        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full">
                            {SOURCES.map((source) => (
                                <span key={source.name} data-bar className={`h-full origin-left ${source.colour}`} style={{ width: `${source.share}%` }} />
                            ))}
                        </div>
                        <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12.5px]">
                            {SOURCES.map((source) => (
                                <li key={source.name} className="flex items-center gap-1.5">
                                    <span className={`size-2 shrink-0 rounded-full ${source.colour}`} />
                                    <span className="truncate text-ink/70">{source.name}</span>
                                    <span className="ml-auto font-semibold tabular-nums">{source.share}%</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Chapter>
        </section>
    );
}

function Chapter({ number, title, body, children }: { number: string; title: [string, string]; body: string; children: React.ReactNode }) {
    return (
        <div data-chapter className="relative mx-auto grid min-h-svh max-w-[1360px] items-center gap-16 px-5 py-28 lg:grid-cols-2 lg:gap-10 lg:px-10">
            <div className="relative z-10">
                <p className="font-(family-name:--font-anton) text-2xl text-(--accent)">{number}</p>
                <h2 data-heading className="mt-4 font-(family-name:--font-anton) text-[clamp(3.4rem,7vw,7rem)] leading-[0.88] uppercase">
                    <span className="block">{title[0]}</span>
                    <span className="block text-(--accent)">{title[1]}</span>
                </h2>
                <p data-rise className="mt-7 max-w-md text-[18px] leading-relaxed opacity-80">
                    {body}
                </p>
            </div>
            <div className="relative z-10">
                {/* phones and tablets: one column has no room for the long line, so each chapter gets a
                    swoosh of its own behind its picture, in that chapter's colour */}
                <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-5 top-[12%] -z-10 h-[76%] w-[calc(100%+2.5rem)] lg:hidden">
                    <path
                        data-swoosh
                        d="M-10 250 C 60 60, 190 20, 230 130 S 330 290, 410 70"
                        fill="none"
                        className="stroke-(--accent)"
                        strokeWidth="26"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                {children}
            </div>
        </div>
    );
}

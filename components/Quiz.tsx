"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PRODUCTS, fmt, type Product } from "../lib/products";
import { useStore } from "../lib/store";

interface Option {
  value: string;
  label: string;
  hint: string;
}

interface Question {
  id: string;
  title: string;
  options: Option[];
}

const QUESTIONS: Question[] = [
  {
    id: "moment",
    title: "Which moment of the day feels most like you?",
    options: [
      { value: "dawn", label: "First light", hint: "Bright, clean, full of plans" },
      { value: "golden", label: "Golden hour", hint: "Warm light, long shadows" },
      { value: "after-dark", label: "After dark", hint: "The city, dressed up" },
      { value: "slow", label: "A slow Sunday", hint: "Soft clothes, no hurry" },
    ],
  },
  {
    id: "mood",
    title: "What mood should your scent carry?",
    options: [
      { value: "radiant", label: "Radiant", hint: "Sunshine and energy" },
      { value: "romantic", label: "Romantic", hint: "Petals and closeness" },
      { value: "confident", label: "Confident", hint: "Composed, unmistakable" },
      { value: "calm", label: "Calm", hint: "Quiet, close to the skin" },
    ],
  },
  {
    id: "strength",
    title: "How present should it be?",
    options: [
      { value: "whisper", label: "A whisper", hint: "Only those close will know" },
      { value: "present", label: "Present", hint: "Noticed, never loud" },
      { value: "bold", label: "Bold", hint: "Leave a trail behind you" },
    ],
  },
  {
    id: "season",
    title: "Which season will you wear it in most?",
    options: [
      { value: "Spring", label: "Spring", hint: "Blossom and breeze" },
      { value: "Summer", label: "Summer", hint: "Heat, citrus, shade" },
      { value: "Autumn", label: "Autumn", hint: "Amber evenings" },
      { value: "Winter", label: "Winter", hint: "Wool, woodsmoke, warmth" },
    ],
  },
  {
    id: "family",
    title: "Any family you already love?",
    options: [
      { value: "Fresh", label: "Fresh", hint: "Citrus and green leaves" },
      { value: "Floral", label: "Floral", hint: "Jasmine, rose, neroli" },
      { value: "Amber", label: "Amber", hint: "Resin, spice, vanilla" },
      { value: "Oud", label: "Oud", hint: "Dark woods and depth" },
      { value: "Musk", label: "Musk", hint: "Soft, clean, skin-like" },
      { value: "none", label: "Surprise me", hint: "No preference at all" },
    ],
  },
  {
    id: "occasion",
    title: "Where will it take you most?",
    options: [
      { value: "Office", label: "The office", hint: "Polished and professional" },
      { value: "Daytime", label: "Every day", hint: "Errands to evenings out" },
      { value: "Evening", label: "Evenings", hint: "Dinners and gatherings" },
      { value: "Weddings", label: "Weddings", hint: "Celebrations and photographs" },
      { value: "Special occasions", label: "Special occasions", hint: "The nights that matter" },
    ],
  },
];

function scoreProduct(p: Product, answers: Record<string, string>): number {
  let score = p.rating; // gentle tie-break toward the best loved
  const familyBonus = (family: string, points: number) => {
    if (p.family === family) score += points;
  };

  switch (answers.moment) {
    case "dawn":
      familyBonus("Fresh", 3);
      familyBonus("Floral", 2);
      if (p.season.includes("Spring") || p.season.includes("Summer")) score += 1;
      break;
    case "golden":
      familyBonus("Amber", 3);
      familyBonus("Oud", 1);
      if (p.occasion.includes("Evening")) score += 1;
      break;
    case "after-dark":
      familyBonus("Oud", 3);
      familyBonus("Amber", 2);
      if (p.strength >= 4) score += 1;
      break;
    case "slow":
      familyBonus("Musk", 3);
      familyBonus("Floral", 1);
      if (p.strength <= 3) score += 1;
      break;
  }

  switch (answers.mood) {
    case "radiant":
      familyBonus("Fresh", 2.5);
      familyBonus("Floral", 1.5);
      break;
    case "romantic":
      familyBonus("Floral", 2.5);
      familyBonus("Musk", 1.5);
      break;
    case "confident":
      familyBonus("Oud", 2.5);
      familyBonus("Amber", 1.5);
      if (p.strength >= 4) score += 0.5;
      break;
    case "calm":
      familyBonus("Musk", 2.5);
      familyBonus("Fresh", 1);
      if (p.strength <= 3) score += 0.5;
      break;
  }

  const strengthTarget =
    answers.strength === "whisper" ? 2.5 : answers.strength === "bold" ? 5 : 4;
  if (answers.strength) {
    score += Math.max(0, 4 - Math.abs(p.strength - strengthTarget) * 1.5);
  }

  if (answers.season) {
    if (p.season.includes(answers.season)) score += 4;
    else if (p.season.includes("All year")) score += 2;
  }

  if (answers.family && answers.family !== "none") {
    familyBonus(answers.family, 5);
  }

  if (answers.occasion && p.occasion.includes(answers.occasion)) score += 4;

  return score;
}

function reasonsFor(p: Product, answers: Record<string, string>): string[] {
  const reasons: string[] = [];
  if (answers.family && answers.family !== "none" && p.family === answers.family) {
    reasons.push(`It sits in the ${p.family} family you already love.`);
  }
  if (answers.season && p.season.includes(answers.season)) {
    reasons.push(`Composed for ${answers.season.toLowerCase()} wear, exactly when you will reach for it.`);
  } else if (answers.season && p.season.includes("All year")) {
    reasons.push("An all-year composition, so it carries you through every season.");
  }
  if (answers.occasion && p.occasion.includes(answers.occasion)) {
    reasons.push(`Made for ${answers.occasion.toLowerCase()} — its natural habitat.`);
  }
  if (answers.strength === "whisper" && p.strength <= 3) {
    reasons.push("It stays close to the skin, a whisper rather than an announcement.");
  } else if (answers.strength === "bold" && p.strength >= 4) {
    reasons.push(`Bold presence with ${p.sillage.toLowerCase()} sillage — it will be remembered.`);
  } else if (answers.strength === "present") {
    reasons.push("Present without shouting, the balance most wearers ask for.");
  }
  reasons.push(`Notes of ${p.notes.toLowerCase()}, rated ${p.rating.toFixed(1)} by ${p.reviews} wearers.`);
  return reasons.slice(0, 4);
}

function BottleFill({ fill, color }: { fill: number; color: string }) {
  return (
    <div aria-hidden="true" className="flex flex-col items-center">
      <div className="h-7 w-9 rounded-t-md bg-gradient-to-b from-brass to-gold" />
      <div className="h-3 w-5 bg-sand" />
      <div className="relative h-44 w-28 overflow-hidden rounded-b-[1.6rem] rounded-t-lg border-2 border-sand bg-cream sm:h-56 sm:w-36">
        <div
          className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
          style={{ height: `${Math.max(6, fill)}%`, backgroundColor: color }}
        />
        <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 rounded-md bg-cream/90 px-2 py-2 text-center">
          <span className="block font-serif text-[11px] tracking-[0.28em] text-espresso">
            VÉLORA
          </span>
          <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-cocoa/70">
            Scent Finder
          </span>
        </div>
        <div className="absolute inset-y-0 left-2 w-3 bg-white/25" />
      </div>
    </div>
  );
}

export default function Quiz() {
  const { add } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const finished = step >= QUESTIONS.length;

  const result = useMemo(() => {
    if (!finished) return null;
    return [...PRODUCTS].sort(
      (a, b) => scoreProduct(b, answers) - scoreProduct(a, answers),
    )[0];
  }, [finished, answers]);

  const choose = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setStep((s) => s + 1);
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  const fill = finished ? 100 : (step / QUESTIONS.length) * 100;
  const fillColor = result ? result.color : "#c9974f";
  const question = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="overflow-hidden rounded-[2rem] bg-champagne/50 px-5 py-10 sm:px-10 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            The Scent Finder
          </p>
          <h2
            id="quiz-heading"
            className="mt-3 font-serif text-4xl leading-tight text-espresso sm:text-5xl"
          >
            Six questions to your signature
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="mx-auto md:mx-0">
            <BottleFill fill={fill} color={fillColor} />
            <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-cocoa/70">
              {finished
                ? "Your bottle is full"
                : `Step ${step + 1} of ${QUESTIONS.length}`}
            </p>
          </div>

          <div className="min-w-0">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={QUESTIONS.length}
              aria-valuenow={Math.min(step, QUESTIONS.length)}
              aria-label="Quiz progress"
              className="h-1.5 overflow-hidden rounded-full bg-sand/70"
            >
              <div
                className="h-full rounded-full bg-terracotta transition-all duration-500"
                style={{ width: `${fill}%` }}
              />
            </div>

            {!finished ? (
              <fieldset key={question.id} className="mt-8">
                <legend className="font-serif text-2xl leading-snug text-espresso sm:text-3xl">
                  {question.title}
                </legend>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {question.options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => choose(question.id, option.value)}
                      className="rounded-2xl border border-sand bg-cream px-5 py-4 text-left transition hover:-translate-y-0.5 hover:border-gold hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span className="block font-serif text-lg text-espresso">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-sm text-cocoa/70">
                        {option.hint}
                      </span>
                    </button>
                  ))}
                </div>
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-terracotta underline decoration-gold/60 underline-offset-4 transition hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <span aria-hidden="true">←</span> Back
                  </button>
                ) : null}
              </fieldset>
            ) : result ? (
              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">
                  Your match
                </p>
                <div className="mt-4 flex flex-col gap-6 sm:flex-row">
                  <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-t-[999px] rounded-b-[1.5rem] bg-cream sm:w-44">
                    <Image
                      src={result.img}
                      alt={`${result.name} by VÉLORA`}
                      fill
                      sizes="(min-width: 640px) 176px, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-4xl leading-tight text-espresso">
                      {result.name}
                    </h3>
                    <p className="mt-1 text-sm tracking-wide text-cocoa/70">
                      {result.family} · {result.notes}
                    </p>
                    <ul className="mt-4 space-y-2 text-cocoa/85">
                      {reasonsFor(result, answers).map((reason) => (
                        <li key={reason} className="flex gap-2.5 leading-relaxed">
                          <span aria-hidden="true" className="mt-0.5 text-gold">
                            ✦
                          </span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 font-serif text-2xl text-espresso">
                      {fmt(result.prices[50])}
                      <span className="ml-2 align-middle text-xs font-sans uppercase tracking-[0.18em] text-cocoa/60">
                        50 ml
                      </span>
                    </p>
                  </div>
                </div>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      add({
                        key: `${result.slug}-50`,
                        name: result.name,
                        detail: `50 ml · ${result.concentration}`,
                        price: result.prices[50],
                        img: result.img,
                      })
                    }
                    className="rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-champagne"
                  >
                    Add to Bag
                  </button>
                  <Link
                    href={`/product/${result.slug}`}
                    className="rounded-full border border-espresso/30 px-7 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.18em] text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-champagne"
                  >
                    View Scent
                  </Link>
                  <button
                    type="button"
                    onClick={restart}
                    className="rounded-full px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-terracotta underline decoration-gold/60 underline-offset-4 transition hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    Retake Quiz
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

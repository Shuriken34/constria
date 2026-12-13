"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Home, Loader2, RefreshCw, Send } from "lucide-react";
import { submitProject, type ProjectState } from "@/lib/quote";
import { site } from "@/lib/site";
import { budgets, estimate, fmt, kinds, materials, num, type Kind, type Material } from "@/lib/calculator";
import { AreaFigure, GazeboIcon, Sketch, Swatch } from "./parts";

type Errors = NonNullable<ProjectState["errors"]>;

const STEPS = ["Lucrarea", "Materialul", "Dimensiunile", "Loc și buget", "Contact"];
const LAST = STEPS.length - 1;
const gazeboSizes: [number, number][] = [[3, 3], [4, 3], [4, 4], [5, 4], [6, 4]];

const field =
  "mt-2 w-full rounded-[14px] border-2 border-plum-900/15 bg-white px-4 py-3.5 text-base font-medium text-plum-900 placeholder:text-muted/60 transition-colors focus:border-red-strong focus:outline-none aria-[invalid=true]:border-red-strong";

const choice =
  "flex h-full cursor-pointer items-center gap-4 rounded-[18px] border-2 border-plum-900/12 bg-white p-4 transition-[border-color,background-color,transform] duration-200 hover:border-plum-900/40 active:scale-[0.98] peer-checked:border-red-strong peer-checked:bg-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red motion-reduce:transition-none";

const chip =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border-2 border-plum-900/15 bg-white px-5 text-center text-[0.95rem] font-bold tabular-nums transition-colors hover:border-plum-900/40 peer-checked:border-red-strong peer-checked:bg-red-strong peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red sm:w-auto";

const pillBtn =
  "inline-flex h-14 items-center gap-2.5 rounded-full px-7 text-[0.9rem] font-extrabold uppercase tracking-[0.06em] transition-colors";

function FieldError({ id, msg }: { id?: string; msg?: string }) {
  if (!msg) return null;
  return <p id={id} className="mt-2 text-sm font-bold text-red-strong">{msg}</p>;
}

/* Bara de progres: pașii parcurși se pot redeschide */
function Progress({ step, reached, onGo }: { step: number; reached: number; onGo: (n: number) => void }) {
  return (
    <ol aria-label="Pașii calculatorului" className="grid grid-cols-5 gap-2">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        const open = i <= reached && !current;
        return (
          <li key={label} aria-current={current ? "step" : undefined}>
            <button type="button" disabled={!open} onClick={() => onGo(i)}
              className="group block w-full text-left disabled:cursor-default">
              <span className={`block h-1.5 rounded-full transition-colors duration-300 ${
                done ? "bg-red-strong" : current ? "bg-plum-900" : "bg-plum-900/12"} ${open ? "group-hover:bg-plum-700" : ""}`} />
              <span className={`mt-2.5 text-[0.8rem] font-bold leading-tight ${current ? "block text-plum-900" : "hidden text-muted sm:block"} ${open ? "group-hover:text-plum-900 group-hover:underline" : ""}`}>
                <span className="sr-only">Pasul {i + 1}: </span>{label}
                {done && <span className="sr-only"> (completat)</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

const initial: ProjectState = { status: "idle" };

export function ProjectWizard() {
  const [state, action, pending] = useActionState(submitProject, initial);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [kind, setKind] = useState<Kind | null>(null);
  const [material, setMaterial] = useState<Material | null>(null);
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [locality, setLocality] = useState("");
  const [budgetChoice, setBudgetChoice] = useState<string | null>(null);
  const [customBudget, setCustomBudget] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [seen, setSeen] = useState(state);

  const uid = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const l = num(length);
  const w = num(width);
  const est = estimate(kind, l, w);
  const gazebo = kind === "foisoare";
  const budget = budgetChoice === "alta" ? (num(customBudget) ? `${fmt(num(customBudget))} lei` : "") : (budgetChoice ?? "");

  function goTo(n: number) {
    window.clearTimeout(timer.current);
    moved.current = true;
    setDir(n > step ? "fwd" : "back");
    setStep(n);
    setReached((r) => Math.max(r, n));
  }

  // Răspunsul serverului: dacă un câmp dintr-un pas anterior e greșit, ne întoarcem la el
  if (state !== seen) {
    setSeen(state);
    const er = state.errors ?? {};
    setErrors(er);
    const back = er.service ? 0 : er.material ? 1 : er.length || er.width ? 2 : er.locality || er.budget ? 3 : null;
    if (back !== null) {
      setDir("back");
      setStep(back);
    }
  }

  // La fiecare pas nou: focus pe titlu (pentru cititoarele de ecran) și cardul la vedere
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    headingRef.current?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top < 72) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, [step]);

  // După trimitere, confirmarea ajunge la vedere
  useEffect(() => {
    if (state.status !== "success") return;
    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top < 72) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, [state.status]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function validate(n: number): Errors {
    const er: Errors = {};
    if (n === 0 && !kind) er.service = "Alege ce construim.";
    if (n === 1 && !material) er.material = "Alege materialul sau „Nu știu încă”.";
    if (n === 2) {
      if (!(l >= 1 && l <= 200)) er.length = "Scrie lungimea în metri (între 1 și 200).";
      if (!(w >= 1 && w <= 200)) er.width = "Scrie lățimea în metri (între 1 și 200).";
    }
    if (n === 3) {
      if (locality.trim().length < 2) er.locality = "Scrie localitatea unde e lucrarea.";
      if (!budget) er.budget = budgetChoice === "alta" ? "Scrie suma în lei." : "Alege un buget sau scrie suma.";
    }
    return er;
  }

  function next() {
    const er = validate(step);
    setErrors(er);
    if (Object.keys(er).length === 0) goTo(step + 1);
  }

  // O alegere pe pașii 1 și 2 te duce singură mai departe
  function pickAndAdvance(apply: () => void, to: number) {
    apply();
    setErrors({});
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => goTo(to), 320);
  }

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    if (step < LAST) {
      ev.preventDefault(); // Enter pe un pas intermediar = Continuă
      next();
    }
  }

  const titles: [string, string][] = [
    ["Ce construim?", "Alege o variantă și trecem singuri la pasul următor."],
    ["Ce material vrei pe acoperiș?", "Nu ești sigur? Alege „Nu știu încă” și îți recomandăm noi."],
    gazebo
      ? ["Cât de mare vrei foișorul?", "Lungimea și lățimea foișorului, fără streașină."]
      : ["Ce dimensiuni are casa?", "Măsurate pe exterior, la pereți. Nu trebuie să fie exacte."],
    ["Unde e lucrarea și ce buget ai?", "Bugetul ne ajută să-ți propunem varianta potrivită."],
    ["Cum te contactăm?", "Te sunăm în cel mult o zi lucrătoare cu oferta."],
  ];

  let body: ReactNode = null;

  if (step === 0) {
    body = (
      <div className="grid gap-3 xl:grid-cols-3">
        {kinds.map((k) => (
          <label key={k.id} className="block">
            <input type="radio" name="kindChoice" value={k.id} className="peer sr-only" checked={kind === k.id}
              onChange={() => pickAndAdvance(() => setKind(k.id), 1)} />
            <span className={`${choice} xl:flex-col xl:items-start xl:p-5`}>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-plum-900 text-cream">
                {k.id === "foisoare" ? <GazeboIcon className="h-6 w-6" /> : k.id === "acoperis-nou"
                  ? <Home className="h-6 w-6" aria-hidden="true" /> : <RefreshCw className="h-6 w-6" aria-hidden="true" />}
              </span>
              <span>
                <span className="block text-lg font-extrabold">{k.title}</span>
                <span className="mt-1 block text-[0.95rem] leading-snug text-muted">{k.text}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
    );
  } else if (step === 1) {
    body = (
      <div className="grid gap-3 sm:grid-cols-2">
        {materials.map((m) => (
          <label key={m.id} className={`block ${m.id === "nu-stiu" ? "sm:col-span-2" : ""}`}>
            <input type="radio" name="materialChoice" value={m.id} className="peer sr-only" checked={material === m.id}
              onChange={() => pickAndAdvance(() => setMaterial(m.id), 2)} />
            <span className={choice}>
              <Swatch id={m.id} className="h-12 w-16" />
              <span>
                <span className="block font-extrabold">{m.title}</span>
                <span className="block text-[0.95rem] leading-snug text-muted">{m.text}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
    );
  } else if (step === 2) {
    body = (
      <>
        <div className="grid gap-5 sm:grid-cols-2">
          {([
            ["length", "Lungime", length, setLength, errors.length],
            ["width", "Lățime", width, setWidth, errors.width],
          ] as const).map(([id, label, value, set, err], i) => (
            <div key={id}>
              <label htmlFor={`${uid}-${id}`} className="font-bold">{label}</label>
              <div className="relative">
                <input id={`${uid}-${id}`} inputMode="decimal" autoComplete="off" value={value} autoFocus={i === 0}
                  onChange={(ev) => set(ev.target.value)} placeholder={gazebo ? (i ? "ex. 3" : "ex. 4") : i ? "ex. 9" : "ex. 12"}
                  className={`${field} pr-12 text-2xl font-bold tabular-nums`}
                  aria-invalid={!!err} aria-describedby={err ? `${uid}-${id}-err` : undefined} />
                <span className="pointer-events-none absolute right-4 bottom-4.5 text-lg font-bold text-muted" aria-hidden="true">m</span>
              </div>
              <FieldError id={`${uid}-${id}-err`} msg={err} />
            </div>
          ))}
        </div>
        {gazebo && (
          <div className="mt-6">
            <p className="font-bold" id={`${uid}-sizes`}>Mărimi des cerute</p>
            <div className="mt-2 flex flex-wrap gap-2.5" role="group" aria-labelledby={`${uid}-sizes`}>
              {gazeboSizes.map(([a, b]) => {
                const on = l === a && w === b;
                return (
                  <button key={`${a}x${b}`} type="button" aria-pressed={on}
                    onClick={() => { setLength(String(a)); setWidth(String(b)); setErrors({}); }}
                    className={`h-11 rounded-full border-2 px-4 font-bold tabular-nums transition-colors ${on
                      ? "border-red-strong bg-red-strong text-white" : "border-plum-900/15 bg-white hover:border-plum-900/40"}`}>
                    {a} × {b} m
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </>
    );
  } else if (step === 3) {
    body = (
      <>
        <label htmlFor={`${uid}-locality`} className="font-bold">Localitate</label>
        <input id={`${uid}-locality`} autoComplete="address-level2" value={locality} autoFocus
          onChange={(ev) => setLocality(ev.target.value)} placeholder="ex. Pitești, Argeș" className={field}
          aria-invalid={!!errors.locality} aria-describedby={errors.locality ? `${uid}-locality-err` : undefined} />
        <FieldError id={`${uid}-locality-err`} msg={errors.locality} />

        <p className="mt-7 font-bold" id={`${uid}-budget-label`}>Buget</p>
        <div className="mt-2 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap" role="radiogroup" aria-labelledby={`${uid}-budget-label`}
          aria-describedby={errors.budget ? `${uid}-budget-err` : undefined}>
          {[...budgets, "alta"].map((b) => (
            <label key={b}>
              <input type="radio" name="budgetChoice" value={b} className="peer sr-only" checked={budgetChoice === b}
                onChange={() => { setBudgetChoice(b); setErrors((er) => ({ ...er, budget: undefined })); }} />
              <span className={chip}>{b === "alta" ? "Altă sumă" : b}</span>
            </label>
          ))}
        </div>
        {budgetChoice === "alta" && (
          <div className="relative mt-4 max-w-xs">
            <label htmlFor={`${uid}-custom`} className="sr-only">Suma, în lei</label>
            <input id={`${uid}-custom`} inputMode="numeric" autoFocus value={customBudget}
              onChange={(ev) => setCustomBudget(ev.target.value.replace(/[^\d]/g, ""))}
              placeholder="ex. 30000" className={`${field} mt-0 pr-14 text-lg tabular-nums`} />
            <span className="pointer-events-none absolute right-4 bottom-4 font-bold text-muted" aria-hidden="true">lei</span>
          </div>
        )}
        <FieldError id={`${uid}-budget-err`} msg={errors.budget} />
      </>
    );
  } else {
    body = (
      <>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-name`} className="font-bold">Nume</label>
            <input id={`${uid}-name`} name="name" autoComplete="name" autoFocus className={field}
              aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} />
            <FieldError id={`${uid}-name-err`} msg={errors.name} />
          </div>
          <div>
            <label htmlFor={`${uid}-phone`} className="font-bold">Telefon</label>
            <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07xx xxx xxx"
              className={field} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${uid}-phone-err` : undefined} />
            <FieldError id={`${uid}-phone-err`} msg={errors.phone} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${uid}-message`} className="font-bold">
              Alte detalii <span className="font-medium text-muted">(opțional)</span>
            </label>
            <textarea id={`${uid}-message`} name="message" rows={3} maxLength={2000} className={field}
              placeholder={gazebo ? "De exemplu: îl vrem lângă piscină, cu masă și bănci." : "De exemplu: vrem și jgheaburi noi."} />
          </div>
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${uid}-website`}>Website</label>
          <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="mt-6 flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 shrink-0 accent-red-strong"
            aria-invalid={!!errors.consent} aria-describedby={errors.consent ? `${uid}-consent-err` : undefined} />
          <span className="text-muted">Sunt de acord ca Constria să mă contacteze la numărul de mai sus pentru această ofertă.</span>
        </label>
        <FieldError id={`${uid}-consent-err`} msg={errors.consent} />
      </>
    );
  }

  const canContinue = step === 0 ? !!kind : step === 1 ? !!material : true;

  const summary: [string, string, number][] = [
    ["Lucrare", kinds.find((k) => k.id === kind)?.title ?? "—", 0],
    ["Material", materials.find((m) => m.id === material)?.title ?? "—", 1],
    ["Dimensiuni", est ? `${fmt(l, 2)} × ${fmt(w, 2)} m · ${fmt(est.footprint, 1)} m² la sol` : "—", 2],
    ["Localitate", locality.trim() || "—", 3],
    ["Buget", budget || "—", 3],
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
      <div ref={cardRef} className="scroll-mt-24 self-start rounded-[28px] bg-white p-[clamp(20px,4vw,48px)] shadow-[0_10px_40px_rgba(46,0,26,0.08)] ring-1 ring-plum-900/10">
        {state.status === "success" ? (
          <div role="status" className="py-4">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-red-strong text-white">
              <Check className="h-8 w-8" aria-hidden="true" />
            </span>
            <p className="display mt-6 text-[clamp(2.6rem,5vw,3.6rem)] leading-[1.15]">Am primit fișa proiectului</p>
            <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-muted">
              {state.message} Dacă e urgent, sună la{" "}
              <a href={site.phoneHref} className="font-extrabold text-plum-900 underline">{site.phone}</a>.
            </p>
          </div>
        ) : (
          <>
            <Progress step={step} reached={reached} onGo={goTo} />

            <form action={action} onSubmit={onSubmit} noValidate className="mt-10">
              <input type="hidden" name="service" value={kind ?? ""} />
              <input type="hidden" name="material" value={material ?? ""} />
              <input type="hidden" name="length" value={length} />
              <input type="hidden" name="width" value={width} />
              <input type="hidden" name="area" value={est ? est.roof.toFixed(1) : ""} />
              <input type="hidden" name="locality" value={locality} />
              <input type="hidden" name="budget" value={budget} />

              <div key={step} className="step-enter" data-dir={dir}>
                <p className="text-sm font-bold text-muted">Pasul {step + 1} din {STEPS.length}</p>
                <h2 ref={headingRef} tabIndex={-1} className="mt-1.5 text-[clamp(1.75rem,3.2vw,2.4rem)] font-extrabold leading-tight focus:outline-none">
                  {titles[step][0]}
                </h2>
                <p className="mt-2 text-lg text-muted">{titles[step][1]}</p>
                <div className="mt-8">{body}</div>
              </div>

              {(step > 0 || canContinue) && (
              <div className="mt-10 flex items-center justify-between gap-4 border-t-2 border-plum-900/8 pt-6">
                {step > 0 ? (
                  <button type="button" onClick={() => goTo(step - 1)}
                    className="inline-flex h-12 items-center gap-2 rounded-full px-3 font-extrabold text-muted hover:text-plum-900">
                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    Înapoi
                  </button>
                ) : <span />}

                {step < LAST ? (
                  canContinue && (
                    <button type="submit" className={`${pillBtn} bg-plum-900 text-cream hover:bg-red-strong`}>
                      Continuă
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  )
                ) : (
                  <button type="submit" disabled={pending} className={`${pillBtn} bg-red-strong text-white hover:bg-plum-900 disabled:opacity-60`}>
                    {pending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                    {pending ? "Se trimite…" : "Trimite fișa"}
                  </button>
                )}
              </div>
              )}
              {/* Pe telefon fișa e sub calculator: suprafața rămâne la vedere */}
              {est && (
                <a href="#fisa" className="sticky bottom-3 z-10 mt-6 flex items-center justify-between gap-4 rounded-full bg-plum-950 py-2.5 pr-2.5 pl-6 text-cream shadow-[0_10px_30px_rgba(46,0,26,0.35)] lg:hidden">
                  <span>
                    <span className="display text-2xl tabular-nums">≈ {fmt(est.roof)}<span className="ml-1 text-[0.7em] normal-case">m²</span></span>{" "}
                    <span className="text-sm text-cream/70">acoperiș</span>
                  </span>
                  <span className="rounded-full bg-cream px-4 py-2 text-sm font-extrabold text-plum-900">Vezi fișa</span>
                </a>
              )}
              {state.status === "error" && state.message && step === LAST && (
                <p role="alert" className="mt-4 font-bold text-red-strong">{state.message}</p>
              )}
            </form>
          </>
        )}
      </div>

      {/* Fișa proiectului, actualizată pe loc */}
      <aside id="fisa" aria-label="Fișa proiectului" className={`lg:sticky lg:top-28 lg:block lg:self-start ${kind ? "" : "hidden"}`}>
        <div className="overflow-hidden rounded-[28px] bg-plum-950 text-cream shadow-[0_20px_60px_rgba(46,0,26,0.28)]">
          <div className="px-7 pt-6">
            <p className="text-lg font-extrabold">Fișa proiectului</p>
            <p className="mt-0.5 text-sm text-cream/60">{gazebo ? "Plan foișor, vedere de sus" : "Plan acoperiș, vedere de sus"}</p>
          </div>
          <div className="px-4 pt-2">
            <Sketch kind={kind} l={l} w={w} />
          </div>
          <div className="border-t border-cream/10 px-7 py-6" aria-live="polite">
            <AreaFigure value={est?.roof ?? null} className="text-[clamp(3.4rem,6vw,4.6rem)]" />
            <p className="mt-2 text-cream/70">suprafață estimată de acoperiș</p>
          </div>
          <dl className="border-t border-cream/10 px-7 py-5">
            {summary.map(([k, v, s]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-cream/10 py-2.5 last:border-b-0">
                <dt className="text-cream/60">{k}</dt>
                <dd className={`text-right font-bold transition-colors ${v === "—" ? (s === step ? "text-red" : "text-cream/35") : ""}`}>
                  {v === "—" && s === step ? "se completează…" : v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="bg-plum-900 px-7 py-4 text-sm leading-relaxed text-cream/70">
            Estimare pentru un acoperiș {gazebo ? "în 2 ape, cu pantă de 30° și streașină de 30 cm" : "în 4 ape, cu pantă de 35° și streașină de 50 cm"}.
            Măsurăm exact la vizită.
          </p>
        </div>
      </aside>
    </div>
  );
}

"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import { Check, Home, Loader2, RefreshCw, Send } from "lucide-react";
import { submitProject, type ProjectState } from "@/lib/quote";
import { site } from "@/lib/site";

/* ---------- Date ---------- */

type Kind = "acoperis-nou" | "schimbare-acoperis" | "foisoare";

const kinds: { id: Kind; title: string; text: string }[] = [
  { id: "schimbare-acoperis", title: "Schimbare acoperiș", text: "Scoatem tabla veche și punem una nouă" },
  { id: "acoperis-nou", title: "Acoperiș nou", text: "Pentru o casă nouă, de la șarpantă" },
  { id: "foisoare", title: "Foișor", text: "Din lemn masiv, cu acoperiș asortat casei" },
];

type Material = "tigla-metalica" | "tabla-cutata" | "tabla-faltuita" | "sindrila-bituminoasa" | "nu-stiu";

const materials: { id: Material; title: string; text: string }[] = [
  { id: "tigla-metalica", title: "Țiglă metalică", text: "Arată ca țigla, ține cât tabla" },
  { id: "tabla-cutata", title: "Tablă cutată", text: "Simplă și economică" },
  { id: "tabla-faltuita", title: "Tablă fălțuită", text: "Linii drepte, aspect modern" },
  { id: "sindrila-bituminoasa", title: "Șindrilă bituminoasă", text: "Potrivită la foișoare" },
  { id: "nu-stiu", title: "Nu știu încă", text: "Vă recomandăm noi la vizită" },
];

const budgets = ["Sub 10.000 lei", "10.000 – 25.000 lei", "25.000 – 50.000 lei", "Peste 50.000 lei"];

/* Estimare: streașină de 50 cm (30 cm la foișor) și pantă de ~35° (30° la foișor). */
function estimate(kind: Kind | null, l: number, w: number) {
  if (!(l > 0 && w > 0)) return null;
  const gazebo = kind === "foisoare";
  const over = gazebo ? 0.6 : 1;
  const cos = gazebo ? Math.cos((30 * Math.PI) / 180) : Math.cos((35 * Math.PI) / 180);
  return { footprint: l * w, roof: ((l + over) * (w + over)) / cos };
}

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const fmt = (n: number, digits = 0) =>
  n.toLocaleString("ro-RO", { maximumFractionDigits: digits, minimumFractionDigits: 0 });

/* ---------- Mostre de material ---------- */

function Swatch({ id }: { id: Material }) {
  const brown = "#5b3326";
  const light = "#7a4a38";
  return (
    <svg viewBox="0 0 48 32" className="h-10 w-14 shrink-0 rounded-[8px]" aria-hidden="true">
      <rect width="48" height="32" fill={id === "nu-stiu" ? "#efd3ba" : brown} />
      {id === "tigla-metalica" &&
        [4, 14, 24].map((y) => (
          <path key={y} d={`M0 ${y + 6} q6 -7 12 0 t12 0 t12 0 t12 0`} fill="none" stroke={light} strokeWidth="3" />
        ))}
      {id === "tabla-cutata" && (
        <path d="M0 26 l4 -20 h4 l4 20 h4 l4 -20 h4 l4 20 h4 l4 -20 h4 l4 20 h4" fill="none" stroke={light} strokeWidth="2.4" />
      )}
      {id === "tabla-faltuita" &&
        [8, 20, 32, 44].map((x) => <rect key={x} x={x - 1} y="0" width="2" height="32" fill={light} />)}
      {id === "sindrila-bituminoasa" &&
        [0, 1, 2].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}-${c}`} x={c * 11 - (r % 2) * 5.5 + 1} y={r * 11 + 1} width="9.5" height="9" rx="1.5" fill={light} />
          )),
        )}
      {id === "nu-stiu" && (
        <text x="24" y="23" textAnchor="middle" fontSize="20" fontWeight="800" fill="#4a002a">?</text>
      )}
    </svg>
  );
}

function GazeboIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 12 4l10 6" />
      <path d="M5 10v10M19 10v10M12 10v10" />
      <path d="M5 15h14" />
    </svg>
  );
}

/* ---------- Schița tehnică ---------- */

function Sketch({ kind, l, w }: { kind: Kind | null; l: number; w: number }) {
  const ready = l > 0 && w > 0;
  const L = ready ? l : 12;
  const W = ready ? w : 9;
  const gazebo = kind === "foisoare";

  // Zona de desen: 300 x 190, centrată
  const s = Math.min(290 / L, 180 / W);
  const rw = L * s;
  const rh = W * s;
  const x = 200 - rw / 2;
  const y = 130 - rh / 2;
  const o = gazebo ? 0.3 * s : 0.5 * s; // streașina, la scară
  const cy = y + rh / 2;
  const cx = x + rw / 2;

  // Acoperiș în 4 ape (casă) sau în 2 ape (foișor), văzut de sus
  let lines: string;
  if (gazebo) {
    lines = rw >= rh ? `M${x - o} ${cy}H${x + rw + o}` : `M${cx} ${y - o}V${y + rh + o}`;
  } else if (rw >= rh) {
    const h = rh / 2;
    lines = `M${x} ${y}L${x + h} ${cy}L${x} ${y + rh}M${x + rw} ${y}L${x + rw - h} ${cy}L${x + rw} ${y + rh}M${x + h} ${cy}H${x + rw - h}`;
  } else {
    const h = rw / 2;
    lines = `M${x} ${y}L${cx} ${y + h}L${x + rw} ${y}M${x} ${y + rh}L${cx} ${y + rh - h}L${x + rw} ${y + rh}M${cx} ${y + h}V${y + rh - h}`;
  }

  const posts = gazebo
    ? [0, 0.5, 1].flatMap((fx) => [0, 1].map((fy) => [x + fx * rw, y + fy * rh]))
    : [];

  const by = y + rh + o + 22; // cota de jos
  const rx = x + rw + o + 22; // cota din dreapta

  return (
    <svg viewBox="0 0 400 270" className={`w-full transition-opacity duration-300 ${ready ? "" : "opacity-40"}`} role="img"
      aria-label={ready ? `Schiță văzută de sus: ${fmt(l, 2)} pe ${fmt(w, 2)} metri` : "Schiță exemplu, completează dimensiunile"}>
      <defs>
        <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#fff3e4" strokeOpacity="0.07" />
        </pattern>
        <marker id="tick" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M2 8 8 2" stroke="#fff3e4" strokeWidth="1.5" />
        </marker>
      </defs>
      <rect width="400" height="270" fill="url(#grid)" />

      {/* Streașina */}
      <rect x={x - o} y={y - o} width={rw + 2 * o} height={rh + 2 * o} fill="#fff3e4" fillOpacity="0.06"
        stroke="#fff3e4" strokeOpacity="0.55" strokeDasharray="5 5" />
      {/* Conturul casei / foișorului */}
      <rect x={x} y={y} width={rw} height={rh} fill="none" stroke="#fff3e4" strokeWidth="2.5" />
      {/* Coama și muchiile */}
      <path d={lines} fill="none" stroke="#f00037" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {posts.map(([px, py], i) => (
        <rect key={i} x={px - 5} y={py - 5} width="10" height="10" fill="#fff3e4" />
      ))}

      {/* Cote */}
      <line x1={x} y1={by} x2={x + rw} y2={by} stroke="#fff3e4" markerStart="url(#tick)" markerEnd="url(#tick)" />
      <text x={cx} y={by - 8} textAnchor="middle" fill="#fff3e4" fontSize="19" fontWeight="700">
        {ready ? `${fmt(l, 2)} m` : "lungime"}
      </text>
      <line x1={rx} y1={y} x2={rx} y2={y + rh} stroke="#fff3e4" markerStart="url(#tick)" markerEnd="url(#tick)" />
      <text x={rx + 10} y={cy} fill="#fff3e4" fontSize="19" fontWeight="700" dominantBaseline="middle"
        transform={`rotate(90 ${rx + 10} ${cy})`} textAnchor="middle">
        {ready ? `${fmt(w, 2)} m` : "lățime"}
      </text>
    </svg>
  );
}

/* ---------- Bucăți de formular ---------- */

const field =
  "mt-2 w-full rounded-[14px] border-2 border-plum-900/15 bg-white px-4 py-3.5 text-base font-medium text-plum-900 placeholder:text-muted/60 transition-colors focus:border-red-strong focus:outline-none aria-[invalid=true]:border-red-strong";

const choice =
  "flex h-full cursor-pointer items-center gap-4 rounded-[18px] border-2 border-plum-900/12 bg-white p-4 transition-[border-color,background-color,transform] duration-200 hover:border-plum-900/40 active:scale-[0.98] peer-checked:border-red-strong peer-checked:bg-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red motion-reduce:transition-none";

function Step({ n, title, hint, error, errorId, children }: {
  n: number; title: string; hint?: string; error?: string; errorId?: string; children: ReactNode;
}) {
  return (
    <fieldset className="min-w-0"aria-describedby={error ? errorId : undefined}>
      <legend className="flex items-center gap-4">
        <span className="display grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum-900 text-xl leading-none text-cream" aria-hidden="true">
          {n}
        </span>
        <span className="text-[1.35rem] font-extrabold leading-tight">{title}</span>
      </legend>
      {hint && <p className="mt-2 text-muted sm:pl-15">{hint}</p>}
      <div className="mt-5">{children}</div>
      <FieldError id={errorId} msg={error} />
    </fieldset>
  );
}

function FieldError({ id, msg }: { id?: string; msg?: string }) {
  if (!msg) return null;
  return <p id={id} className="mt-2 text-sm font-bold text-red-strong">{msg}</p>;
}

/* ---------- Secțiunea ---------- */

const initial: ProjectState = { status: "idle" };

export function ProjectCalculator() {
  const [state, action, pending] = useActionState(submitProject, initial);
  const [kind, setKind] = useState<Kind | null>(null);
  const [material, setMaterial] = useState<Material | null>(null);
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [locality, setLocality] = useState("");
  const [budgetChoice, setBudgetChoice] = useState<string | null>(null);
  const [customBudget, setCustomBudget] = useState("");
  const uid = useId();
  const e = state.errors ?? {};

  const l = num(length);
  const w = num(width);
  const est = estimate(kind, l, w);
  const gazebo = kind === "foisoare";
  const budget =
    budgetChoice === "alta" ? (num(customBudget) ? `${fmt(num(customBudget))} lei` : "") : (budgetChoice ?? "");

  const summary: [string, string][] = [
    ["Lucrare", kinds.find((k) => k.id === kind)?.title ?? "—"],
    ["Material", materials.find((m) => m.id === material)?.title ?? "—"],
    ["Dimensiuni", est ? `${fmt(l, 2)} × ${fmt(w, 2)} m · ${fmt(est.footprint, 1)} m² la sol` : "—"],
    ["Localitate", locality.trim() || "—"],
    ["Buget", budget || "—"],
  ];

  return (
    <section id="calculator" className="bg-cream py-[clamp(72px,10vw,140px)]">
      <div className="mx-auto w-full max-w-[1360px] px-[clamp(16px,4vw,48px)]">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <h2 className="reveal display shrink-0 text-[clamp(2.8rem,7vw,6.5rem)] leading-[1.08]">
            Calculează-ți
            <br />
            proiectul
          </h2>
          <p className="reveal max-w-[46ch] text-lg leading-relaxed text-muted">
            Alege lucrarea, materialul și dimensiunile, iar noi îți calculăm pe loc suprafața acoperișului.
            Trimite-ne fișa și te sunăm cu oferta.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          {state.status === "success" ? (
            <div role="status" className="rounded-[28px] bg-white p-[clamp(24px,4vw,48px)]">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-red-strong text-white">
                <Check className="h-8 w-8" aria-hidden="true" />
              </span>
              <p className="display mt-6 text-5xl leading-[1.15]">Am primit fișa proiectului</p>
              <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-muted">
                {state.message} Dacă e urgent, sună la{" "}
                <a href={site.phoneHref} className="font-extrabold text-plum-900 underline">{site.phone}</a>.
              </p>
            </div>
          ) : (
            <form action={action} noValidate className="space-y-12 rounded-[28px] bg-white/60 p-[clamp(20px,4vw,44px)] ring-1 ring-plum-900/10">
              <input type="hidden" name="service" value={kind ?? ""} />
              <input type="hidden" name="material" value={material ?? ""} />
              <input type="hidden" name="area" value={est ? est.roof.toFixed(1) : ""} />
              <input type="hidden" name="budget" value={budget} />

              <Step n={1} title="Ce construim?" error={e.service} errorId={`${uid}-service`}>
                <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {kinds.map((k) => (
                    <label key={k.id} className="block">
                      <input type="radio" name="kindChoice" value={k.id} className="peer sr-only"
                        checked={kind === k.id} onChange={() => setKind(k.id)} />
                      <span className={`${choice} md:flex-col md:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start`}>
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum-900 text-cream">
                          {k.id === "foisoare" ? <GazeboIcon className="h-5 w-5" /> : k.id === "acoperis-nou" ? <Home className="h-5 w-5" aria-hidden="true" /> : <RefreshCw className="h-5 w-5" aria-hidden="true" />}
                        </span>
                        <span>
                          <span className="block text-lg font-extrabold">{k.title}</span>
                          <span className="mt-1 block text-[0.95rem] leading-snug text-muted">{k.text}</span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </Step>

              <Step n={2} title="Ce material vrei pe acoperiș?" error={e.material} errorId={`${uid}-material`}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {materials.map((m) => (
                    <label key={m.id} className={`block ${m.id === "nu-stiu" ? "sm:col-span-2" : ""}`}>
                      <input type="radio" name="materialChoice" value={m.id} className="peer sr-only"
                        checked={material === m.id} onChange={() => setMaterial(m.id)} />
                      <span className={choice}>
                        <Swatch id={m.id} />
                        <span>
                          <span className="block font-extrabold">{m.title}</span>
                          <span className="block text-[0.95rem] leading-snug text-muted">{m.text}</span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </Step>

              <Step n={3} title={gazebo ? "Cât de mare vrei foișorul?" : "Ce dimensiuni are casa?"}
                hint={gazebo ? "Lungimea și lățimea foișorului, fără streașină." : "Măsurate pe exterior, la pereți. Nu trebuie să fie exacte."}>
                <div className="grid gap-5 sm:grid-cols-2">
                  {([
                    ["length", "Lungime", length, setLength, e.length],
                    ["width", "Lățime", width, setWidth, e.width],
                  ] as const).map(([id, label, value, set, err]) => (
                    <div key={id}>
                      <label htmlFor={`${uid}-${id}`} className="font-bold">{label}</label>
                      <div className="relative">
                        <input id={`${uid}-${id}`} name={id} inputMode="decimal" autoComplete="off" value={value}
                          onChange={(ev) => set(ev.target.value)} placeholder={id === "length" ? "ex. 12" : "ex. 9"}
                          className={`${field} pr-12 text-lg tabular-nums`}
                          aria-invalid={!!err} aria-describedby={err ? `${uid}-${id}-err` : undefined} />
                        <span className="pointer-events-none absolute right-4 bottom-4 font-bold text-muted" aria-hidden="true">m</span>
                      </div>
                      <FieldError id={`${uid}-${id}-err`} msg={err} />
                    </div>
                  ))}
                </div>
              </Step>

              <Step n={4} title="Unde și cu ce buget?" error={e.budget} errorId={`${uid}-budget`}>
                <label htmlFor={`${uid}-locality`} className="font-bold">Localitate</label>
                <input id={`${uid}-locality`} name="locality" autoComplete="address-level2" value={locality}
                  onChange={(ev) => setLocality(ev.target.value)} placeholder="ex. Pitești, Argeș" className={field}
                  aria-invalid={!!e.locality} aria-describedby={e.locality ? `${uid}-locality-err` : undefined} />
                <FieldError id={`${uid}-locality-err`} msg={e.locality} />

                <p className="mt-6 font-bold" id={`${uid}-budget-label`}>Buget</p>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap" role="radiogroup" aria-labelledby={`${uid}-budget-label`}>
                  {[...budgets, "alta"].map((b) => (
                    <label key={b}>
                      <input type="radio" name="budgetChoice" value={b} className="peer sr-only"
                        checked={budgetChoice === b} onChange={() => setBudgetChoice(b)} />
                      <span className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full text-center text-[0.95rem] sm:w-auto border-2 border-plum-900/15 bg-white px-5 font-bold tabular-nums transition-colors hover:border-plum-900/40 peer-checked:border-red-strong peer-checked:bg-red-strong peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red">
                        {b === "alta" ? "Altă sumă" : b}
                      </span>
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
              </Step>

              <Step n={5} title="Cum te contactăm?">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-name`} className="font-bold">Nume</label>
                    <input id={`${uid}-name`} name="name" autoComplete="name" className={field}
                      aria-invalid={!!e.name} aria-describedby={e.name ? `${uid}-name-err` : undefined} />
                    <FieldError id={`${uid}-name-err`} msg={e.name} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-phone`} className="font-bold">Telefon</label>
                    <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07xx xxx xxx"
                      className={field} aria-invalid={!!e.phone} aria-describedby={e.phone ? `${uid}-phone-err` : undefined} />
                    <FieldError id={`${uid}-phone-err`} msg={e.phone} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`${uid}-message`} className="font-bold">
                      Alte detalii <span className="font-medium text-muted">(opțional)</span>
                    </label>
                    <textarea id={`${uid}-message`} name="message" rows={3} maxLength={2000} className={field}
                      placeholder="De exemplu: vrem și jgheaburi noi, sau foișorul lângă piscină." />
                  </div>
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor={`${uid}-website`}>Website</label>
                  <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
                </div>

                <label className="mt-6 flex cursor-pointer items-start gap-3">
                  <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 shrink-0 accent-red-strong"
                    aria-invalid={!!e.consent} aria-describedby={e.consent ? `${uid}-consent-err` : undefined} />
                  <span className="text-muted">Sunt de acord ca Constria să mă contacteze la numărul de mai sus pentru această ofertă.</span>
                </label>
                <FieldError id={`${uid}-consent-err`} msg={e.consent} />

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button type="submit" disabled={pending}
                    className="inline-flex h-14 items-center gap-2.5 rounded-full bg-red-strong px-8 text-[0.9rem] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-plum-900 disabled:opacity-60">
                    {pending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                    {pending ? "Se trimite…" : "Trimite fișa proiectului"}
                  </button>
                  {state.status === "error" && state.message && (
                    <p role="alert" className="font-bold text-red-strong">{state.message}</p>
                  )}
                </div>
              </Step>

              {/* Pe telefon fișa e sub formular: rezultatul rămâne la vedere în timp ce completezi */}
              {est && (
                <a href="#fisa" className="sticky bottom-3 z-10 flex items-center justify-between gap-4 rounded-full bg-plum-950 py-2.5 pr-2.5 pl-6 text-cream shadow-[0_10px_30px_rgba(46,0,26,0.35)] lg:hidden">
                  <span><span className="display text-2xl tabular-nums">≈ {fmt(est.roof)}<span className="ml-1 text-[0.7em] normal-case">m²</span></span> <span className="text-sm text-cream/70">acoperiș</span></span>
                  <span className="rounded-full bg-cream px-4 py-2 text-sm font-extrabold text-plum-900">Vezi fișa</span>
                </a>
              )}
            </form>
          )}

          {/* Fișa proiectului, actualizată pe loc */}
          <aside id="fisa" aria-label="Fișa proiectului" className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-[28px] bg-plum-950 text-cream shadow-[0_20px_60px_rgba(46,0,26,0.28)]">
              <div className="px-7 pt-6">
                <p className="text-lg font-extrabold">Fișa proiectului</p>
                <p className="mt-0.5 text-sm text-cream/60">{gazebo ? "Plan foișor, vedere de sus" : "Plan acoperiș, vedere de sus"}</p>
              </div>
              <div className="px-4 pt-2">
                <Sketch kind={kind} l={l} w={w} />
              </div>
              <div className="border-t border-cream/10 px-7 py-6" aria-live="polite">
                <p className="display text-[clamp(3.4rem,6vw,4.6rem)] leading-none tabular-nums">
                  {est ? <>≈ {fmt(est.roof)}<span className="ml-2 text-[0.55em] normal-case">m²</span></> : <span className="text-cream/35">—<span className="ml-2 text-[0.55em] normal-case">m²</span></span>}
                </p>
                <p className="mt-2 text-cream/70">suprafață estimată de acoperiș</p>
              </div>
              <dl className="border-t border-cream/10 px-7 py-5">
                {summary.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-cream/10 py-2.5 last:border-b-0">
                    <dt className="text-cream/60">{k}</dt>
                    <dd className={`text-right font-bold ${v === "—" ? "text-cream/35" : ""}`}>{v}</dd>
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
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { estimate } from "@/lib/calculator";
import { AreaFigure, Sketch } from "./parts";

const example = estimate("schimbare-acoperis", 12, 9);

/* Pe prima pagină: o invitație spre pagina calculatorului */
export function CalculatorTeaser() {
  return (
    <section className="bg-cream py-[clamp(72px,10vw,140px)]">
      <div className="mx-auto grid w-full max-w-[1360px] items-center gap-12 px-[clamp(16px,4vw,48px)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h2 className="reveal display text-[clamp(2.8rem,7vw,6.5rem)] leading-[1.08]">
            Calculează-ți
            <br />
            proiectul
          </h2>
          <p className="reveal mt-6 max-w-[46ch] text-lg leading-relaxed text-muted">
            Alege acoperișul sau foișorul, materialul și dimensiunile. Îți desenăm planul și îți calculăm pe loc
            suprafața acoperișului, apoi te sunăm cu oferta.
          </p>
          <ol className="reveal mt-8 flex flex-wrap gap-x-6 gap-y-2 font-bold text-plum-900/80">
            {["Lucrarea", "Materialul", "Dimensiunile", "Loc și buget", "Contact"].map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className="display grid h-7 w-7 place-items-center rounded-full bg-plum-900 text-sm leading-none text-cream" aria-hidden="true">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <Link href="/calculator/"
            className="reveal mt-10 inline-flex h-14 items-center gap-2.5 rounded-full bg-red-strong px-8 text-[0.9rem] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-plum-900">
            Începe calculul
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <Link href="/calculator/" aria-label="Deschide calculatorul"
          className="reveal group block overflow-hidden rounded-[28px] bg-plum-950 text-cream shadow-[0_20px_60px_rgba(46,0,26,0.28)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
          <div className="px-7 pt-6">
            <p className="text-lg font-extrabold">Fișa proiectului</p>
            <p className="mt-0.5 text-sm text-cream/60">Exemplu: casă de 12 × 9 m</p>
          </div>
          <div className="px-4 pt-2">
            <Sketch kind="schimbare-acoperis" l={12} w={9} />
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-cream/10 px-7 py-6">
            <div>
              <AreaFigure value={example?.roof ?? null} className="text-[clamp(3rem,5vw,4.2rem)]" />
              <p className="mt-2 text-cream/70">suprafață estimată de acoperiș</p>
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-plum-900 transition-colors group-hover:bg-red group-hover:text-white">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}

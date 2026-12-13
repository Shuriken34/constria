import type { Metadata } from "next";
import Link from "next/link";
import { ProjectWizard } from "@/components/calculator/ProjectWizard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";

export const metadata: Metadata = {
  title: "Calculator acoperiș și foișor — Constria",
  description:
    "Alege lucrarea, materialul și dimensiunile și află pe loc suprafața estimată a acoperișului. Trimite-ne fișa proiectului și te sunăm cu oferta.",
};

const wrap = "mx-auto w-full max-w-[1360px] px-[clamp(16px,4vw,48px)]";

export default function CalculatorPage() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <section className="bg-plum-900 text-cream">
          <div className={`${wrap} pt-[clamp(40px,5vw,72px)] pb-[clamp(88px,10vw,140px)]`}>
            <nav aria-label="Unde te afli" className="text-sm font-semibold text-cream/70">
              <Link href="/" className="hover:text-cream">Prima pagină</Link>
              <span aria-hidden="true"> / </span>
              <span className="text-cream">Calculator</span>
            </nav>
            <div className="mt-6 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <h1 className="hero-fade display text-[clamp(3rem,8vw,6.5rem)] leading-[1.08]">
                Calculează-ți
                <br />
                <span className="text-red">proiectul</span>
              </h1>
              <p className="hero-fade max-w-[44ch] text-lg leading-relaxed text-cream/85">
                Cinci pași scurți: ce construim, din ce material, cât de mare, unde și cu ce buget. La final îți
                lași numărul și te sunăm cu oferta.
              </p>
            </div>
          </div>
        </section>

        <section className="pb-[clamp(72px,10vw,140px)]">
          <div className={`${wrap} -mt-[clamp(56px,8vw,112px)]`}>
            <ProjectWizard />
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </>
  );
}

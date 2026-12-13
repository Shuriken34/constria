// Datele și calculele pentru calculatorul de acoperiș / foișor (folosite și pe server, și în browser).

export type Kind = "acoperis-nou" | "schimbare-acoperis" | "foisoare";

export const kinds: { id: Kind; title: string; text: string }[] = [
  { id: "schimbare-acoperis", title: "Schimbare acoperiș", text: "Scoatem tabla veche și punem una nouă" },
  { id: "acoperis-nou", title: "Acoperiș nou", text: "Pentru o casă nouă, de la șarpantă" },
  { id: "foisoare", title: "Foișor", text: "Din lemn masiv, cu acoperiș asortat casei" },
];

export type Material = "tigla-metalica" | "tabla-cutata" | "tabla-faltuita" | "sindrila-bituminoasa" | "nu-stiu";

export const materials: { id: Material; title: string; text: string }[] = [
  { id: "tigla-metalica", title: "Țiglă metalică", text: "Arată ca țigla, ține cât tabla" },
  { id: "tabla-cutata", title: "Tablă cutată", text: "Simplă și economică" },
  { id: "tabla-faltuita", title: "Tablă fălțuită", text: "Linii drepte, aspect modern" },
  { id: "sindrila-bituminoasa", title: "Șindrilă bituminoasă", text: "Potrivită la foișoare" },
  { id: "nu-stiu", title: "Nu știu încă", text: "Vă recomandăm noi la vizită" },
];

export const budgets = ["Sub 10.000 lei", "10.000 – 25.000 lei", "25.000 – 50.000 lei", "Peste 50.000 lei"];

/* Estimare: streașină de 50 cm (30 cm la foișor) și pantă de ~35° (30° la foișor). */
export function estimate(kind: Kind | null, l: number, w: number) {
  if (!(l > 0 && w > 0)) return null;
  const gazebo = kind === "foisoare";
  const over = gazebo ? 0.6 : 1;
  const cos = gazebo ? Math.cos((30 * Math.PI) / 180) : Math.cos((35 * Math.PI) / 180);
  return { footprint: l * w, roof: ((l + over) * (w + over)) / cos };
}

export const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const fmt = (n: number, digits = 0) =>
  n.toLocaleString("ro-RO", { maximumFractionDigits: digits, minimumFractionDigits: 0 });


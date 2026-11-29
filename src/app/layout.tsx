import type { Metadata } from "next";
import { Anton, Figtree } from "next/font/google";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://constria.ro"),
  title: "Constria — schimbare acoperiș, foișoare și garduri",
  description:
    "Constria schimbă acoperișuri vechi cu unele noi, construiește foișoare din lemn și montează garduri de orice tip. Facem și acoperișuri noi, vopsire de tablă și terase. Lucrăm oriunde în România, non-stop. Cere o ofertă: 0740 293 991.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${anton.variable} ${figtree.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Marchează că JS rulează, ca elementele animate să pornească ascunse fără să clipească */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Date pentru Google: numele firmei, sigla și contactul */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Constria",
              url: "https://constria.ro/",
              logo: "https://constria.ro/logo.png",
              telephone: "+40740293991",
              email: "contact@constria.ro",
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

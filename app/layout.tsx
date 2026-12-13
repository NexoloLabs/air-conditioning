import type { Metadata } from "next";
import localFont from "next/font/local";
import { copy } from "./content";
import "./site.css";

const ru = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-cyrillic-wght-normal.woff2",
  weight: "100 900", display: "swap", variable: "--ru", adjustFontFallback: false
});
const latin = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900", display: "swap", variable: "--latin", adjustFontFallback: false
});
export const metadata: Metadata = {
  title: copy.title, description: copy.description,
  icons: { icon: '/air.svg' },
  robots: { index: false, follow: false }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" className={ru.variable + " " + latin.variable}><body>{children}</body></html>;
}

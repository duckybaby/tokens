import type { Metadata } from "next";
import {
  DM_Sans,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

// The app's own UI font. Separate from the fonts the generated system can
// use, so changing a pairing never restyles the tool itself.
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

// Families available to the generated system. Each exposes a CSS variable
// that lib/type/fonts.ts points the heading/body/mono slots at. next/font
// self-hosts and subsets these, so adding a pairing costs one request, not
// a Google Fonts round trip.
const interSystem = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
const jetbrainsMonoSystem = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const fontVars = [
  inter.variable,
  jetbrainsMono.variable,
  interSystem.variable,
  instrumentSerif.variable,
  spaceGrotesk.variable,
  dmSans.variable,
  jetbrainsMonoSystem.variable,
].join(" ");

export const metadata: Metadata = {
  title: "tokens.shankar.design",
  description:
    "Colour, type and layout tokens with a value per mode. Export to Figma variables and CSS.",
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('tokens:theme') || 'auto';
    var resolved = t === 'auto'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : t;
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.dataset.theme = t;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontVars} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}

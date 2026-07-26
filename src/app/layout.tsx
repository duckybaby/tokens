import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// The app's own UI fonts, and only those. The generated system's families
// are picked from the full Google catalogue at runtime (see
// components/type/FontLoader), which next/font cannot do — it needs family
// names at build time. Keeping the two separate means changing a pairing
// never restyles the tool itself.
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

const fontVars = `${inter.variable} ${jetbrainsMono.variable}`;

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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}

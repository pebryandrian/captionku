import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "CaptionKu — Caption & Deskripsi Produk AI untuk UMKM",
  description:
    "Buat caption Instagram, TikTok, deskripsi marketplace, dan pesan WhatsApp jualan dalam hitungan detik. Gratis, bahasa Indonesia, ramah UMKM.",
  keywords: ["caption ai", "umkm", "copywriting", "deskripsi produk", "caption instagram"],
  openGraph: {
    title: "CaptionKu — Caption & Deskripsi Produk AI untuk UMKM",
    description:
      "Isi 1 form, dapat 3 variasi caption siap pakai. Bahasa Indonesia natural, tanpa klaim palsu.",
    type: "website",
    locale: "id_ID",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a09" },
  ],
};

// Script kecil untuk menghindari kedip tema sebelum hydration selesai.
const themeScript = `
(function(){
  try {
    var stored = localStorage.getItem('captionku:theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var dark = stored ? stored === 'dark' : prefersDark;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${sans.variable} font-sans`}>
        <a href="#main" className="sr-only-focusable">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}

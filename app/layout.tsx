import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/newsreader/index.css";
import "./globals.css";
import { read } from "../lib/read";
export async function generateMetadata() {
  const p = await read();
  return {
    title: p.name + " | Personal Website",
    description: p.intro,
    robots: {
      index: process.env.SITE_VERIFIED === "true",
      follow: process.env.SITE_VERIFIED === "true",
    },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.classList.toggle('dark',localStorage.theme==='dark')}catch{}",
          }}
        />
        {children}
      </body>
    </html>
  );
}

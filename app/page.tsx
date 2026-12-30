import Site from "../components/Site";
import { read } from "../lib/read";
export default async function Home() {
  const p = await read();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: p.name,
            description: p.intro,
            knowsLanguage: p.languages.split(","),
            image: p.photo || undefined,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Site profile={p} />
    </>
  );
}

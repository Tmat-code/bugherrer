import Link from 'next/link';

// P83: vises i stedet for en formular (meld ind, kontakt, tilmeld), når bugherrer er lukket.
export default function LukketKort({
  titel,
  tekst,
  knapTekst,
  knapHref,
}: {
  titel: string;
  tekst: string;
  knapTekst: string;
  knapHref: string;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="kort p-8 text-center">
        <span className="text-4xl" aria-hidden>🔒</span>
        <h1 className="mt-3 text-xl font-black text-asfalt-900">{titel}</h1>
        <p className="mt-2 text-sm text-asfalt-600">{tekst}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a href={knapHref} className="btn-primary">
            {knapTekst}
          </a>
          <Link href="/" className="btn-ghost">
            Se arkivet
          </Link>
        </div>
      </div>
    </div>
  );
}

import { garageFeedbackUrl } from '@/lib/garage-links';

// P83: banner øverst på alle sider, når bugherrer er lukket (se lib/lukket.ts).
// Kun dansk (Torben 4-12). Vises af layoutet, der selv afgør om siden er lukket.
export default function LukketBanner({ garage }: { garage: string }) {
  return (
    <div className="border-b-4 border-asfalt-900 bg-hjelm-400 text-asfalt-900" role="status">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="text-sm font-bold leading-snug">
          <span aria-hidden>🔒</span> Bugherrer er lukket for nye meldinger, stemmer og
          kommentarer. Alt herinde bliver stående, så du kan læse det - men meld og stem videre
          på Zeekr Garage.
        </p>
        <a
          href={garageFeedbackUrl(garage)}
          className="shrink-0 self-start rounded-lg border-2 border-asfalt-900 bg-asfalt-900 px-3 py-1.5 text-sm font-black text-hjelm-300 hover:bg-asfalt-800 sm:self-center"
        >
          Til zeekr-garage.dk →
        </a>
      </div>
    </div>
  );
}

import LukketKort from '@/components/LukketKort';
import { erLukket, garageBase } from '@/lib/lukket';
import { garageFeedbackUrl } from '@/lib/garage-links';
import { Suspense } from 'react';
import OpretFlow from '@/components/OpretFlow';

export const dynamic = 'force-dynamic';

export default function OpretSide() {
  // P83: lukket for nye meldinger - send videre til garagen.
  if (erLukket()) {
    return (
      <LukketKort
        titel="Bugherrer er lukket for nye meldinger"
        tekst="Meld din fejl eller dit ønske på Zeekr Garage i stedet. Find den først i listen dér - findes den allerede, så stem på den."
        knapTekst="Meld på Zeekr Garage →"
        knapHref={garageFeedbackUrl(garageBase())}
      />
    );
  }
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-black text-asfalt-900">
        Meld en bugherre <span aria-hidden>🚧</span>
      </h1>
      <p className="mt-2 text-asfalt-600">
        Inden vi graver en ny byggegrund ud, tjekker vi lige to ting — så admin
        slipper for dobbeltarbejde.
      </p>
      <div className="mt-6">
        <Suspense fallback={<p className="text-asfalt-500">Henter…</p>}>
          <OpretFlow />
        </Suspense>
      </div>
    </div>
  );
}

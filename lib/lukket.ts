// P83 (garagens backlog): Bugherrer lukker for nye meldinger 31-12-2026 og bliver
// stående som skrivebeskyttet arkiv. Det sker AF SIG SELV på tidspunktet - ingen deploy.
//
// LUKKET_FRA (env i Coolify) styrer tidspunktet. Standard: 2026-12-31 00.00 dansk tid.
// Til test kan den sættes tilbage i tiden (fx 2026-12-01T00:00:00+01:00) og fjernes igen.
// En ugyldig værdi falder tilbage til standarden (så siden aldrig lukker "for sent" ved en
// tastefejl, og aldrig lukker før tid uden at nogen har bedt om det).
//
// Efter tidspunktet: siden viser et banner, knapperne bliver til "videre til garagen", og
// serveren afviser al skrivning fra besøgende (meld, stem, bekræft bil, kommentér, løsning,
// følg, kontakt, tilmeld). Admin-login og admin-handlinger virker stadig. Afmeld af mails
// virker også stadig (at slippe for mails skal altid kunne lade sig gøre).

import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import crypto from 'node:crypto';

const STANDARD_LUKKET_FRA = '2026-12-31T00:00:00+01:00';

export function lukketFra(): Date {
  const raa = (process.env.LUKKET_FRA || '').trim();
  const d = new Date(raa || STANDARD_LUKKET_FRA);
  return Number.isNaN(d.getTime()) ? new Date(STANDARD_LUKKET_FRA) : d;
}

export function erLukket(nu: Date = new Date()): boolean {
  if (erArkivKald()) return true;
  return nu.getTime() >= lukketFra().getTime();
}

// P84 (garagens backlog): arkiv-kopien. /api/admin/arkiv henter appens egne sider internt
// og lægger dem i en zip, der lægges på Cloudflare Pages. Disse interne kald bærer en
// hemmelighed, som kun findes i processens hukommelse (ny ved hver opstart, kan ikke
// gættes udefra). Har et kald den, vises siden altid som LUKKET - så en kopi taget før
// 31-12 ser ud som efter lukningen. Ingen andre kan udløse det.
const g = globalThis as unknown as { __bugherrerArkiv?: string };
export const ARKIV_HEMMELIGHED: string = (g.__bugherrerArkiv ??= crypto
  .randomBytes(24)
  .toString('hex'));
export const ARKIV_HEADER = 'x-bugherrer-arkiv';

export function erArkivKald(): boolean {
  try {
    return headers().get(ARKIV_HEADER) === ARKIV_HEMMELIGHED;
  } catch {
    return false; // uden for et request (fx build)
  }
}

// Garagens adresse. Kan overstyres med GARAGE_URL (fx til test), ellers den rigtige.
export function garageBase(): string {
  return (process.env.GARAGE_URL || 'https://zeekr-garage.dk').trim().replace(/\/+$/, '');
}

export const LUKKET_FEJLTEKST =
  'Bugherrer er lukket for nye meldinger, stemmer og kommentarer. Meld og stem videre på zeekr-garage.dk.';

// Fælles svar fra API'et, når siden er lukket.
export function lukketSvar() {
  return NextResponse.json({ error: LUKKET_FEJLTEKST, lukket: true }, { status: 403 });
}

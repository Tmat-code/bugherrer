import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { erAdmin } from '@/lib/auth';
import { queries } from '@/lib/db';
import { ARKIV_HEADER, ARKIV_HEMMELIGHED } from '@/lib/lukket';
import { lavZip } from '@/lib/zip';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// P84 (garagens backlog): fast kopi af bugherrer til Cloudflare Pages.
// Henter appens egne offentlige sider internt (som en ikke-logget-ind besøgende, altid
// i LUKKET udgave), lægger sidens egen kode (/_next/static) og public/ ved, og giver en
// zip. Zip'en uploades til Cloudflare Pages-projektet "bugherrer-arkiv"; en Worker på
// bugherrer.dk viser kopien, når appen på Pixa ikke svarer.
//
// Søgning og filtre virker i kopien, fordi de kører i browseren på listen, som allerede
// står i siden.

const SPRING_OVER = /^\/(admin|api|foelg)(\/|$)/;
const MAKS_SIDER = 1000;

function filNavn(sti: string): string {
  if (sti === '/') return 'index.html';
  return sti.replace(/^\//, '').replace(/\/$/, '') + '.html';
}

function laesMappe(rod: string, prefiks: string, ud: { navn: string; data: Buffer }[]) {
  if (!fs.existsSync(rod)) return;
  for (const e of fs.readdirSync(rod, { withFileTypes: true })) {
    const fuld = path.join(rod, e.name);
    const navn = prefiks + e.name;
    if (e.isDirectory()) laesMappe(fuld, navn + '/', ud);
    else if (e.isFile()) ud.push({ navn, data: fs.readFileSync(fuld) });
  }
}

export async function GET() {
  if (!erAdmin()) {
    return NextResponse.json({ error: 'Ikke autoriseret' }, { status: 401 });
  }

  const base = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const hent = (sti: string) =>
    fetch(base + sti, {
      cache: 'no-store',
      redirect: 'manual',
      headers: { [ARKIV_HEADER]: ARKIV_HEMMELIGHED, 'accept-language': 'da' },
    });

  const fejlIds = queries.alleFejl.all().map((f) => f.id);
  const koe: string[] = [
    '/',
    '/faq',
    '/links',
    '/tjekliste',
    '/opret',
    '/kontakt',
    '/tilmeld',
    ...fejlIds.map((id) => `/fejl/${id}`),
  ];
  const set = new Set<string>(koe);
  const filer: { navn: string; data: Buffer }[] = [];
  const fejl: string[] = [];

  while (koe.length) {
    const sti = koe.shift()!;
    if (set.size > MAKS_SIDER) {
      fejl.push('for mange sider');
      break;
    }
    const svar = await hent(sti);
    if (svar.status !== 200) {
      fejl.push(`${sti} -> ${svar.status}`);
      continue;
    }
    const html = await svar.text();
    filer.push({ navn: filNavn(sti), data: Buffer.from(html, 'utf8') });
    // Find interne side-links (href="/..."), uden ?query og #anker.
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      let ny = m[1];
      if (ny.length > 1) ny = ny.replace(/\/$/, '');
      if (ny.startsWith('/_next/') || SPRING_OVER.test(ny) || /\.[a-z0-9]{2,5}$/i.test(ny)) continue;
      if (!set.has(ny)) {
        set.add(ny);
        koe.push(ny);
      }
    }
  }

  // 404-siden (Pages bruger 404.html - uden den ville Pages vise forsiden for ukendte stier).
  const ikkeFundet = await hent('/arkiv-side-der-ikke-findes');
  if (ikkeFundet.status === 404) {
    filer.push({ navn: '404.html', data: Buffer.from(await ikkeFundet.text(), 'utf8') });
  } else fejl.push(`404-side -> ${ikkeFundet.status}`);

  for (const sti of ['/robots.txt', '/sitemap.xml']) {
    const s = await hent(sti);
    if (s.status === 200) filer.push({ navn: sti.slice(1), data: Buffer.from(await s.arrayBuffer()) });
    else fejl.push(`${sti} -> ${s.status}`);
  }

  // Tjeklistens PDF (statisk indhold) - ligger som fil, og _redirects får /api/tjekliste
  // til at pege på den, så knappen "Hent som PDF" også virker i kopien.
  const pdf = await hent('/api/tjekliste');
  if (pdf.status === 200) {
    filer.push({ navn: 'api/tjekliste.pdf', data: Buffer.from(await pdf.arrayBuffer()) });
    filer.push({ navn: '_redirects', data: Buffer.from('/api/tjekliste /api/tjekliste.pdf 200\n') });
  } else fejl.push(`/api/tjekliste -> ${pdf.status}`);

  if (fejl.length) {
    return NextResponse.json({ error: 'Kopien blev ikke lavet', fejl }, { status: 500 });
  }

  const sider = filer.filter((f) => f.navn.endsWith('.html')).length;
  laesMappe(path.join(process.cwd(), '.next', 'static'), '_next/static/', filer);
  laesMappe(path.join(process.cwd(), 'public'), '', filer);

  const taget = new Date().toISOString();
  filer.push({
    navn: 'kopi.json',
    data: Buffer.from(
      JSON.stringify({ kopi: 'bugherrer', taget, lukket: true, sider, meldinger: fejlIds.length }, null, 2),
    ),
  });

  const zip = lavZip(filer);
  const dato = taget.slice(0, 10);
  return new NextResponse(new Uint8Array(zip), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="bugherrer-arkiv-${dato}.zip"`,
      'cache-control': 'no-store',
    },
  });
}

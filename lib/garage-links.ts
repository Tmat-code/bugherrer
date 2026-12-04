// Links til Zeekr Garage (P83). Rene funktioner, så de også kan bruges i klient-komponenter
// (basen hentes på serveren via garageBase() i lib/lukket.ts og gives med som prop).
//
// /fra-bugherrer/<id> på garagen sender videre til den melding, der er importeret fra
// bugherrer-meldingen med det id (ukendt id -> garagens /feedback). Bugherrer skal ikke
// kende garagens database - kun sit eget id.

export function garageMeldingUrl(base: string, bugherrerId: number): string {
  return `${base}/fra-bugherrer/${bugherrerId}`;
}

export function garageFeedbackUrl(base: string): string {
  return `${base}/feedback`;
}

import { LOCALE } from "./format";

export type KnownClient = { name: string; phone: string | null };

const MAX_MATCHES = 3;

/** Phones type different apostrophes; a double name is two words. */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase(LOCALE)
    .replaceAll(/[’ʼ`]/g, "'")
    .replaceAll(/[\s-]+/g, " ")
    .trim();
}

export function matchClients(clients: KnownClient[], query: string): KnownClient[] {
  const start = normalize(query);
  if (!start) return [];
  return clients
    .filter(({ name }) => ` ${normalize(name)}`.includes(` ${start}`))
    .slice(0, MAX_MATCHES);
}

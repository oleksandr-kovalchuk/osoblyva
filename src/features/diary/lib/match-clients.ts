export type KnownClient = { name: string; phone: string | null };

const MAX_MATCHES = 3;

/** Phones type different apostrophes, and a double name counts as two words. */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase("uk-UA")
    .replaceAll(/[’ʼ`]/g, "'")
    .replaceAll(/[\s-]+/g, " ")
    .trim();
}

/** Up to three clients with a word that starts with the query, in the given order. */
export function matchClients(clients: KnownClient[], query: string): KnownClient[] {
  const start = normalize(query);
  if (!start) return [];
  return clients
    .filter(({ name }) => ` ${normalize(name)}`.includes(` ${start}`))
    .slice(0, MAX_MATCHES);
}

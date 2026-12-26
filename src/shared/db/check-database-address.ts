const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** For the owner's script: says why it must not work with this database, or null when it may. */
export function checkDatabaseAddress(address: string, isProduction: boolean): string | null {
  const url = URL.parse(address);
  if (!url || !/^postgres(?:ql)?:$/.test(url.protocol)) return "Це не адреса бази.";
  const isLocal = LOCAL_HOSTS.has(url.hostname);
  if (isProduction && isLocal) return "Це локальна база. Для неї запусти команду без --production.";
  if (!isProduction && !isLocal) {
    return "У .env не локальна база. Для справжньої запусти команду з --production.";
  }
  return null;
}

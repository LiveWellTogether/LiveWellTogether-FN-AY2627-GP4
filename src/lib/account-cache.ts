/** Unowned legacy records are retained but must never be assigned to a new login. */
export const accountStateKey = (accountId: string) =>
  `lw.appState.${accountId}`;

export async function readAccountCache<T>(
  accountId: string | null,
  read: (key: string) => Promise<T | null>,
): Promise<T | null> {
  return accountId ? read(accountStateKey(accountId)) : null;
}

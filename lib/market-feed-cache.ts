/**
 * Short-lived cache for data that is the same for every visitor.
 *
 * Entries are shared between people, so anything tied to the signed-in
 * resident must come from `personalise`, which runs on every call and is never
 * stored.
 */
export class SharedFeedCache<TShared extends object> {
  private entries = new Map<string, { data: TShared; timestamp: number }>();

  constructor(private ttlMs: number) {}

  async get<TPersonal extends object>(
    key: string,
    loadShared: () => Promise<TShared>,
    personalise: () => Promise<TPersonal>,
  ): Promise<TShared & TPersonal> {
    const [shared, personal] = await Promise.all([this.getShared(key, loadShared), personalise()]);
    return { ...shared, ...personal };
  }

  clear(keyPart?: string) {
    if (!keyPart) return this.entries.clear();
    for (const key of this.entries.keys()) {
      if (key.includes(keyPart)) this.entries.delete(key);
    }
  }

  private async getShared(key: string, load: () => Promise<TShared>): Promise<TShared> {
    const hit = this.entries.get(key);
    if (hit && Date.now() - hit.timestamp < this.ttlMs) return hit.data;
    const data = await load();
    this.entries.set(key, { data, timestamp: Date.now() });
    return data;
  }
}

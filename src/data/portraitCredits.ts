import { assetUrl } from '../utils/assetUrl';

export interface PortraitCreditRecord {
  id: string;
  name: string;
  kind: string;
  kindLabel: string;
  note: string;
  sourceTitle: string;
  sourceUrl: string;
  commonsPageId: number;
  artist: string;
  license: string;
  licenseUrl: string;
  portraitUrl: string;
}

let creditsPromise: Promise<PortraitCreditRecord[]> | null = null;

export function loadPortraitCredits(): Promise<PortraitCreditRecord[]> {
  if (!creditsPromise) {
    creditsPromise = fetch(assetUrl('/portraits/credits.json')).then(async (response) => {
      if (!response.ok) throw new Error('Image credits are unavailable');
      const data = await response.json() as { schemaVersion: number; entries: PortraitCreditRecord[] };
      if (data.schemaVersion !== 1 || !Array.isArray(data.entries)) throw new Error('Invalid image credits');
      return data.entries;
    }).catch((error) => { creditsPromise = null; throw error; });
  }
  return creditsPromise;
}

export async function getPortraitCredit(id: string): Promise<PortraitCreditRecord> {
  const credit = (await loadPortraitCredits()).find((item) => item.id === id);
  if (!credit) throw new Error(`Missing portrait credit: ${id}`);
  return credit;
}

import type { FigureDetail, FigureIndex, FigureIndexItem, HistoricalFigure } from '../types';
import { HISTORICAL_FIGURES } from './figures';
import { assetUrl } from '../utils/assetUrl';

export const CATALOG_FIGURE_COUNT = 120;

let indexPromise: Promise<FigureIndex> | null = null;
const shardPromises = new Map<string, Promise<HistoricalFigure[]>>();

function getStaticFigureIndex(): FigureIndexItem[] {
  return HISTORICAL_FIGURES.map(({ quote, quoteSource, summary, biographyMilestones, strengths, blindSpots, dimensionNotes, evidenceSource, alternativeArchetype, ...figure }) => figure);
}

function loadIndex(): Promise<FigureIndex> {
  if (!indexPromise) {
    indexPromise = fetch(assetUrl('/data/figures/index.json')).then((response) => {
      if (!response.ok) throw new Error(`Failed to load figure index: ${response.status}`);
      return response.json() as Promise<FigureIndex>;
    });
  }
  return indexPromise;
}

export function getFigureIndex(): FigureIndexItem[] {
  return getStaticFigureIndex();
}

export async function loadFigureLibrary(): Promise<FigureIndexItem[]> {
  try {
    const index = await loadIndex();
    return index.figures.length > 0 ? index.figures : getStaticFigureIndex();
  } catch {
    return getStaticFigureIndex();
  }
}

export function loadFigureShard(shardId: string): Promise<HistoricalFigure[]> {
  const cached = shardPromises.get(shardId);
  if (cached) return cached;
  const promise = fetch(assetUrl(`/data/figures/shards/${shardId}.json`)).then(async (response) => {
    if (!response.ok) throw new Error(`Failed to load figure shard: ${response.status}`);
    return response.json() as Promise<HistoricalFigure[]>;
  }).catch((error) => {
    shardPromises.delete(shardId);
    throw error;
  });
  shardPromises.set(shardId, promise);
  return promise;
}

export async function getFigureByIdAsync(id: string): Promise<HistoricalFigure | undefined> {
  const index = await loadIndex().catch(() => undefined);
  const item = index?.figures.find((figure) => figure.id === id) ?? getStaticFigureIndex().find((figure) => figure.id === id);
  if (!item) return undefined;
  if (!item.shardId) return HISTORICAL_FIGURES.find((figure) => figure.id === id);
  const shard = await loadFigureShard(item.shardId).catch(() => []);
  return shard.find((figure) => figure.id === id) ?? HISTORICAL_FIGURES.find((figure) => figure.id === id);
}

export type { FigureDetail };

import { useEffect, useState } from 'react';

const keyedCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();

export interface SpriteRegion {
  dataUrl: string;
  width: number;
  height: number;
}

const spriteSheetCache = new Map<string, SpriteRegion[]>();
const spriteSheetInFlight = new Map<string, Promise<SpriteRegion[]>>();

export interface KeyOptions {
  /** Key out enclosed interior white pockets too (great for straw, tinsel, holly, coil stars) */
  keyInteriorWhite?: boolean;
}

function isNearWhitePixel(
  data: Uint8ClampedArray,
  idx: number,
  threshold: number,
  maxDiff: number
): boolean {
  const p = idx * 4;
  const r = data[p];
  const g = data[p + 1];
  const b = data[p + 2];
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const lum = (r + g + b) / 3;
  return lum > threshold && maxC - minC < maxDiff;
}

function buildBackgroundMask(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  keyInteriorWhite: boolean,
  removeLargeNeutralPockets = false
): Uint8Array {
  const total = w * h;
  const isBg = new Uint8Array(total);

  if (keyInteriorWhite) {
    for (let i = 0; i < total; i++) {
      if (isNearWhitePixel(data, i, 226, 28)) {
        isBg[i] = 1;
      }
    }
    return isBg;
  }

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueIfWhite = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhitePixel(data, idx, 222, 34)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueIfWhite(x, 0);
    enqueueIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueueIfWhite(0, y);
    enqueueIfWhite(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueueIfWhite(x - 1, y);
    if (x < w - 1) enqueueIfWhite(x + 1, y);
    if (y > 0) enqueueIfWhite(x, y - 1);
    if (y < h - 1) enqueueIfWhite(x, y + 1);
  }

  // Optionally remove enclosed pure-white studio pockets (e.g., between a staff and robe)
  // while preserving warm ivory porcelain highlights and small specular glints.
  if (removeLargeNeutralPockets) {
    const compVisited = new Uint8Array(total);
    const compQueue = new Int32Array(total);
    for (let i = 0; i < total; i++) {
      if (isBg[i] || compVisited[i]) continue;
      if (!isNearWhitePixel(data, i, 238, 12)) continue;

      let cHead = 0;
      let cTail = 0;
      compVisited[i] = 1;
      compQueue[cTail++] = i;

      while (cHead < cTail) {
        const cur = compQueue[cHead++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        const neighbors = [
          cx > 0 ? cur - 1 : -1,
          cx < w - 1 ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy < h - 1 ? cur + w : -1,
        ];
        for (let n = 0; n < 4; n++) {
          const nb = neighbors[n];
          if (nb >= 0 && !isBg[nb] && !compVisited[nb] && isNearWhitePixel(data, nb, 238, 12)) {
            compVisited[nb] = 1;
            compQueue[cTail++] = nb;
          }
        }
      }

      if (cTail >= 55) {
        for (let k = 0; k < cTail; k++) {
          isBg[compQueue[k]] = 1;
        }
      }
    }
  }

  return isBg;
}

function applyAlphaAndDespill(
  data: Uint8ClampedArray,
  isBg: Uint8Array,
  w: number,
  h: number
): void {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (isBg[idx]) {
        data[p + 3] = 0;
      } else {
        const nearBg =
          (x > 0 && isBg[idx - 1]) ||
          (x < w - 1 && isBg[idx + 1]) ||
          (y > 0 && isBg[idx - w]) ||
          (y < h - 1 && isBg[idx + w]);
        if (nearBg) {
          const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
          if (lum > 180) {
            const factor = Math.max(0, Math.min(1, (238 - lum) / 58));
            data[p + 3] = Math.round(255 * factor);
          }
          data[p] = Math.round(data[p] * 0.84);
          data[p + 1] = Math.round(data[p + 1] * 0.84);
          data[p + 2] = Math.round(data[p + 2] * 0.8);
        }
      }
    }
  }
}

function processWhiteKey(src: string, keyInteriorWhite: boolean): Promise<string> {
  const cacheKey = `${src}::${keyInteriorWhite ? 'all' : 'edge'}`;
  const cached = keyedCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const existing = inFlight.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No 2D context'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, w, h);
      const isBg = buildBackgroundMask(imgData.data, w, h, keyInteriorWhite, false);
      applyAlphaAndDespill(imgData.data, isBg, w, h);

      ctx.putImageData(imgData, 0, 0);
      const out = canvas.toDataURL('image/png');
      keyedCache.set(cacheKey, out);
      inFlight.delete(cacheKey);
      resolve(out);
    };
    img.onerror = () => {
      inFlight.delete(cacheKey);
      reject(new Error(`Failed to load ${src}`));
    };
    img.src = src;
  });

  inFlight.set(cacheKey, promise);
  return promise;
}

function processSpriteSheet(src: string, expectedCount: number): Promise<SpriteRegion[]> {
  const cacheKey = `${src}::sprites::${expectedCount}`;
  const cached = spriteSheetCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const existing = spriteSheetInFlight.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<SpriteRegion[]>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No 2D context'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const isBg = buildBackgroundMask(data, w, h, false, true);
      applyAlphaAndDespill(data, isBg, w, h);
      ctx.putImageData(imgData, 0, 0);

      // Compute foreground column density to split side-by-side statues along empty white valleys
      const colFg = new Int32Array(w);
      for (let x = 0; x < w; x++) {
        let count = 0;
        for (let y = 0; y < h; y++) {
          if (!isBg[y * w + x]) count++;
        }
        colFg[x] = count;
      }

      const splitPoints: number[] = [0];
      const sliceWidth = w / expectedCount;
      for (let s = 1; s < expectedCount; s++) {
        const target = s * sliceWidth;
        const winStart = Math.max(splitPoints[splitPoints.length - 1] + 20, Math.round(target - sliceWidth * 0.3));
        const winEnd = Math.min(w - 20, Math.round(target + sliceWidth * 0.3));

        let minCount = Number.POSITIVE_INFINITY;
        for (let x = winStart; x <= winEnd; x++) {
          if (colFg[x] < minCount) minCount = colFg[x];
        }

        // Find the widest contiguous run at minCount (e.g. clean whitespace gap) and split at its center
        let bestRunStart = Math.round(target);
        let bestRunLen = 0;
        let curStart = -1;
        for (let x = winStart; x <= winEnd; x++) {
          if (colFg[x] <= minCount + 2) {
            if (curStart === -1) curStart = x;
            const len = x - curStart + 1;
            if (len > bestRunLen) {
              bestRunLen = len;
              bestRunStart = curStart;
            }
          } else {
            curStart = -1;
          }
        }
        splitPoints.push(Math.round(bestRunStart + bestRunLen / 2));
      }
      splitPoints.push(w);

      const regions: SpriteRegion[] = [];
      for (let i = 0; i < expectedCount; i++) {
        const sx = splitPoints[i];
        const ex = splitPoints[i + 1];

        let minX = ex;
        let maxX = sx;
        let minY = h;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = sx; x < ex; x++) {
            const p = (y * w + x) * 4;
            if (data[p + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (minX >= maxX || minY >= maxY) {
          minX = sx;
          maxX = Math.max(sx + 1, ex - 1);
          minY = 0;
          maxY = h - 1;
        } else {
          minX = Math.max(sx, minX - 4);
          maxX = Math.min(ex - 1, maxX + 4);
          minY = Math.max(0, minY - 4);
          maxY = Math.min(h - 1, maxY + 4);
        }

        const cropW = maxX - minX + 1;
        const cropH = maxY - minY + 1;
        const subCanvas = document.createElement('canvas');
        subCanvas.width = cropW;
        subCanvas.height = cropH;
        const subCtx = subCanvas.getContext('2d');
        if (subCtx) {
          subCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
          regions.push({
            dataUrl: subCanvas.toDataURL('image/png'),
            width: cropW,
            height: cropH,
          });
        }
      }

      spriteSheetCache.set(cacheKey, regions);
      spriteSheetInFlight.delete(cacheKey);
      resolve(regions);
    };
    img.onerror = () => {
      spriteSheetInFlight.delete(cacheKey);
      reject(new Error(`Failed to load sprite sheet ${src}`));
    };
    img.src = src;
  });

  spriteSheetInFlight.set(cacheKey, promise);
  return promise;
}

export function useKeyedImage(src: string, options?: KeyOptions): string | null {
  const keyInterior = Boolean(options?.keyInteriorWhite);
  const cacheKey = `${src}::${keyInterior ? 'all' : 'edge'}`;
  const [dataUrl, setDataUrl] = useState<string | null>(() => keyedCache.get(cacheKey) ?? null);

  useEffect(() => {
    let cancelled = false;
    processWhiteKey(src, keyInterior)
      .then((res) => {
        if (!cancelled) setDataUrl(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [src, keyInterior]);

  return dataUrl;
}

export function useKeyedSpriteRegion(
  src: string,
  expectedCount: number,
  index: number
): SpriteRegion | null {
  const cacheKey = `${src}::sprites::${expectedCount}`;
  const [regions, setRegions] = useState<SpriteRegion[] | null>(
    () => spriteSheetCache.get(cacheKey) ?? null
  );

  useEffect(() => {
    let cancelled = false;
    processSpriteSheet(src, expectedCount)
      .then((res) => {
        if (!cancelled) setRegions(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [src, expectedCount]);

  if (!regions || !regions[index]) return null;
  return regions[index];
}

// Types for the few things the OMR worker uses from the vendored JavaScript reader.
export interface GrayPage {
  data: Uint8Array;
  width: number;
  height: number;
}
export interface Progress {
  stage: string;
  ratio: number;
}
export function recognizePage(
  page: GrayPage,
  models: unknown,
  meta: unknown,
  options?: { onProgress?: (p: Progress) => void; title?: string; upstream?: boolean },
): Promise<{ musicXml: string; imgsz: number }>;
export function rgbaToGray(rgba: Uint8ClampedArray | Uint8Array, width: number, height: number): Uint8Array;
export function createModels(ort: unknown, sessions: Record<string, unknown>, meta: unknown): unknown;
export const META_FILE: string;
export function modelFiles(size: string): Record<"trunk" | "verifier" | "evidence", string>;
export function setForcedReading(f: { key: number } | null): void;

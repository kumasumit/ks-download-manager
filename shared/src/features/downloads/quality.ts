/** The quality menu's heights (specs/plan-video-quality.md, Q1 and Q4). */
export interface Quality {
  height: number;
  /** Estimated bytes of that video with its audio; unknown when the site gives no size. */
  size: number | null;
}

/** The value of "Best available" in the menu and in the extension's message. */
export const BEST = 0;

export const heightLabel = (height: number): string => (height === 2160 ? "4K (2160p)" : `${height}p`);

/** The menu's starting choice: the height asked for when the video offers it, else best. */
export function startingQuality(asked: number | null | undefined, offered: Quality[]): number {
  return offered.some((q) => q.height === asked) ? (asked as number) : BEST;
}

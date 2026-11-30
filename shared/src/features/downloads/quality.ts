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

/** A finished video's frame and codecs, read from the file (Rust's `media::Media`). */
export interface Media {
  width: number;
  height: number;
  video: string;
  audio?: string | null;
}

const STEPS = [4320, 2160, 1440, 1080, 720, 480, 360, 240, 144];

/** The picture's size as people name it, for portrait and widescreen films too
 * (specs/plan-quality-badge.md, QB3): the short side, or what a 16:9 frame as long would
 * have. */
export const pictureLines = (m: Media): number => Math.max(Math.min(m.width, m.height), (Math.max(m.width, m.height) * 9) / 16);

/** "8K", "4K", "1080p" …: the highest step the picture reaches within 90%. */
export function qualityLabel(m: Media): string {
  const p = pictureLines(m);
  const step = STEPS.find((s) => p >= 0.9 * s);
  if (step === undefined) return `${Math.min(m.width, m.height)}p`;
  return step === 4320 ? "8K" : step === 2160 ? "4K" : `${step}p`;
}

const CODECS: Record<string, string> = {
  h264: "H.264", hevc: "H.265/HEVC", vp9: "VP9", vp8: "VP8", av1: "AV1", mpeg4: "MPEG-4", mpeg2video: "MPEG-2",
  aac: "AAC", opus: "Opus", mp3: "MP3", flac: "FLAC", vorbis: "Vorbis", ac3: "AC-3", eac3: "E-AC-3",
};

/** A short readable codec name; ffprobe's own for any other. */
export const codecName = (c: string): string => CODECS[c] ?? c;

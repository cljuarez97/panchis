/** Phones, in either orientation. */
export const isCompact = (width: number, height: number) => Math.min(width, height) < 600;

type Content = { board: boolean; crowded: boolean };

/** Sizes that keep every button of the person's screen in sight. Height 0 means the picture gives way to the board. */
export function sceneLayout(width: number, height: number, { board, crowded }: Content) {
  const compact = isCompact(width, height);
  const columns = width >= 600 && width > height;
  if (!compact) return { compact, columns, pictureHeight: Math.min(width * 0.3, height * 0.33) };
  if (crowded || (board && (columns || height < 600))) return { compact, columns, pictureHeight: 0 };
  return { compact, columns, pictureHeight: Math.min(width * 0.58, height * (columns ? 0.4 : board ? 0.21 : 0.27)) };
}

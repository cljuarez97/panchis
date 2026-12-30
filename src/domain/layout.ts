/** Phones, in either orientation. */
export const isCompact = (width: number, height: number) => Math.min(width, height) < 600;

/** Small phones, and any phone lying on its side. */
export const isShort = (width: number, height: number) => isCompact(width, height) && height < 600;

/** "Grande" grows less on short phones: a hidden button is worse than a slightly smaller letter. */
export const textScale = (width: number, height: number, large: boolean) => {
  if (!large) return 1;
  return isShort(width, height) ? 1.12 : 1.25;
};

type Content = { board: boolean; crowded: boolean; large?: boolean; photo?: boolean };

/** Sizes that keep every button of the person's screen in sight. Height 0 means the picture gives way to the board. */
export function sceneLayout(width: number, height: number, { board, crowded, large, photo }: Content) {
  const compact = isCompact(width, height);
  const columns = width >= 600 && width > height;
  // Faces need more room than decorative pictures.
  if (photo) return { compact, columns, pictureHeight: height * (columns ? 0.5 : 0.34) };
  if (!compact) return { compact, columns, pictureHeight: Math.min(width * 0.3, height * (large && board ? 0.22 : 0.33)) };
  if (crowded || (board && (columns || large || height < 600))) return { compact, columns, pictureHeight: 0 };
  return { compact, columns, pictureHeight: Math.min(width * 0.58, height * (columns ? 0.4 : board || large ? 0.21 : 0.27)) };
}

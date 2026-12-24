import type { Moment } from '@/domain/dates';

export const colors = {
  ink: '#14251f', soft: '#465a52', line: '#7b8d85', page: '#e3ebe7', paper: '#ffffff', brand: '#0b5a43', tint: '#dcefe6',
  danger: '#a01616', dangerTint: '#fbe3e1', warn: '#7a3b00', warnTint: '#ffedd6',
};
/** Each pair has a contrast ratio above 10:1. */
export const scenes: Record<Moment, { bg: string; fg: string }> = {
  manana: { bg: '#cfe6f5', fg: '#10263a' },
  comida: { bg: '#fbe39a', fg: '#33260a' },
  tarde: { bg: '#f6c9a8', fg: '#3a1c0c' },
  noche: { bg: '#0e1626', fg: '#d9cfb8' },
};

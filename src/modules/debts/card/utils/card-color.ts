// @/modules/debts/card/utils/card-color.ts

const cardPalette = [
  '#168AAD',
  '#D1495B',
  '#D6A23A',
  '#7559A6',
  '#4F7C5B',
  '#364F6B',
  '#C66B36',
  '#737373',
  '#0F766E',
  '#9B4D96',
] as const

export function getCardColor(cardId: number): string {
  const paletteIndex = Math.abs(Math.trunc(cardId) - 1) % cardPalette.length
  return cardPalette[paletteIndex]
}

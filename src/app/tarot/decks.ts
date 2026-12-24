import { SOURCE, type Suit, type TarotCard } from "./tarot-data";
import type { DeckId } from "./settings";

type Deck = {
  label: string;
  /** Tên file trên Wikimedia Commons, không có đuôi .jpg */
  file(card: TarotCard): string;
  art: string;
  artUrl: string;
};

const DODAL_LETTER: Record<Suit, string> = {
  major: "M",
  wands: "B",
  cups: "C",
  swords: "E",
  pentacles: "D",
};

/**
 * Số của lá trong bộ Marseille, tính từ id (id đánh theo Rider–Waite–Smith):
 * ở bộ này Justice là VIII và Force là XI, ngược với Rider–Waite–Smith.
 */
function marseilleNumber(card: TarotCard) {
  const n = Number(card.id.slice(-2));
  if (card.suit !== "major") return n;
  return n === 8 ? 11 : n === 11 ? 8 : n;
}

export const DECKS: Record<DeckId, Deck> = {
  rws: {
    label: "Rider–Waite",
    file: (card) => card.file,
    art: SOURCE.art,
    artUrl: SOURCE.artUrl,
  },
  // Jean Dodal, Lyon, khoảng 1701–1715 (bản của BnF) — public domain.
  marseille: {
    label: "Marseille",
    file: (card) =>
      `Jean_Dodal_${DODAL_LETTER[card.suit]}${String(marseilleNumber(card)).padStart(2, "0")}`,
    art: "Jean Dodal — Tarot de Marseille (Lyon, c. 1701–1715)",
    artUrl:
      "https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille_-_Jean_Dodal",
  },
};

export function imageUrl(deck: DeckId, card: TarotCard, width = 480) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${DECKS[deck].file(card)}.jpg?width=${width}`;
}

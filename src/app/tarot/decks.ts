import { SOURCE, type Suit, type TarotCard } from "./tarot-data";

export type DeckId = "rws" | "marseille";

type Deck = {
  label: string;
  /** Tên file trên Wikimedia Commons, không có đuôi .jpg */
  file(card: TarotCard): string;
  title(card: TarotCard): string;
  art: string;
  artUrl: string;
};

/**
 * Jean Dodal, Lyon, khoảng 1701–1715 (bản của BnF) — public domain.
 * Tên theo thứ tự in trên lá: Justice là VIII và Force là XI, ngược với Rider–Waite–Smith.
 */
const TRUMPS = [
  "Le Fol",
  "Le Bateleur",
  "La Papesse",
  "L’Impératrice",
  "L’Empereur",
  "Le Pape",
  "L’Amoureux",
  "Le Chariot",
  "La Justice",
  "L’Ermite",
  "La Roue de Fortune",
  "La Force",
  "Le Pendu",
  "L’Arcane sans nom",
  "Tempérance",
  "Le Diable",
  "La Maison Dieu",
  "L’Étoile",
  "La Lune",
  "Le Soleil",
  "Le Jugement",
  "Le Monde",
];

const RANKS = [
  "As",
  "Deux",
  "Trois",
  "Quatre",
  "Cinq",
  "Six",
  "Sept",
  "Huit",
  "Neuf",
  "Dix",
  "Valet",
  "Cavalier",
  "Reine",
  "Roi",
];

const SUITS: Record<Exclude<Suit, "major">, { letter: string; of: string }> = {
  wands: { letter: "B", of: "de Bâton" },
  cups: { letter: "C", of: "de Coupe" },
  swords: { letter: "E", of: "d’Épée" },
  pentacles: { letter: "D", of: "de Denier" },
};

/** Số của lá trong bộ Marseille, tính từ id (id đánh theo Rider–Waite–Smith). */
function marseilleNumber(card: TarotCard) {
  const n = Number(card.id.slice(-2));
  if (card.suit !== "major") return n;
  return n === 8 ? 11 : n === 11 ? 8 : n;
}

export const DECKS: Record<DeckId, Deck> = {
  rws: {
    label: "Rider–Waite",
    file: (card) => card.file,
    title: (card) => card.name,
    art: SOURCE.art,
    artUrl: SOURCE.artUrl,
  },
  marseille: {
    label: "Marseille",
    file(card) {
      const letter = card.suit === "major" ? "M" : SUITS[card.suit].letter;
      return `Jean_Dodal_${letter}${String(marseilleNumber(card)).padStart(2, "0")}`;
    },
    title(card) {
      const n = marseilleNumber(card);
      return card.suit === "major"
        ? TRUMPS[n]
        : `${RANKS[n - 1]} ${SUITS[card.suit].of}`;
    },
    art: "Jean Dodal — Tarot de Marseille (Lyon, c. 1701–1715)",
    artUrl:
      "https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille_-_Jean_Dodal",
  },
};

export const DECK_IDS = Object.keys(DECKS) as DeckId[];

export function imageUrl(deck: DeckId, card: TarotCard, width = 480) {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${DECKS[deck].file(card)}.jpg?width=${width}`;
}

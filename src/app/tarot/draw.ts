import type { DeckId, Lang } from "./settings";
import { cardContent } from "./decks";
import { TEXT } from "./i18n";
import { DECK, type TarotCard } from "./tarot-data";
import { randomInt } from "./tarot-random";

/** Một lá đã rời bộ bài. */
export type Draw = {
  deck: DeckId;
  card: TarotCard;
  reversed: boolean;
  open: boolean;
};

export const ALL_IDS = DECK.map((c) => c.id);
const BY_ID = new Map(DECK.map((c) => [c.id, c]));

/** Bốc lá `id`: xuôi hay ngược do may rủi. */
export const drawCard = (deck: DeckId, id: string): Draw => ({
  deck,
  card: BY_ID.get(id)!,
  reversed: randomInt(2) === 1,
  open: false,
});

export const cardName = (d: Draw, lang: Lang) =>
  cardContent(d.deck, d.card).name[lang];

export const fullName = (d: Draw, lang: Lang) =>
  `${cardName(d, lang)}${d.reversed ? ` (${TEXT[lang].reversed})` : ""}`;

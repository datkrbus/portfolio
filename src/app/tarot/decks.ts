import { OFFICE, OFFICE_SUITS } from "./office-data";
import {
  DECK,
  placeName,
  SOURCE,
  type Meaning,
  type Suit,
  type TarotCard,
} from "./tarot-data";
import type { DeckId, Lang } from "./settings";

type Deck = {
  label: Record<Lang, string>;
  imageUrl(card: TarotCard): string;
  /** null: tranh gốc của trang này, không có nguồn ngoài. */
  art: { credit: string; url: string } | null;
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

/**
 * Wikimedia xếp ảnh vào thư mục theo hai ký tự đầu MD5 của tên file. Ghi sẵn ở đây,
 * theo thứ tự lá trong DECK, để lấy thẳng ảnh: đường dẫn Special:FilePath đi qua
 * một bước chuyển hướng không có CORS nên WebGL không dùng được.
 */
const FOLDERS = {
  rws: "90de88d2c38ddb9bf54d3ce02bd7f85553db7f17ddff110fffa49d3be46be70b6a160dce36f87a35d717ae602484adfa62041a9e02bf232934a72fd44cb0d433fd9f423596a66a49f042ecd5881c",
  marseille:
    "c7b8676c111a2ffeed0a54634c7c4b1eb1b4b2cc36d752b484dc21d041ecca233664468552e3c7574603735f928a408ac014dbf2d06196daeef331c2fcee00823c957b0a7d88fab3e6d566d1673c",
};
const INDEX = new Map(DECK.map((c, i) => [c.id, i]));

function commons(deck: keyof typeof FOLDERS, card: TarotCard, file: string) {
  const at = INDEX.get(card.id)! * 2;
  const dir = FOLDERS[deck].slice(at, at + 2);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${dir[0]}/${dir}/${file}.jpg/500px-${file}.jpg`;
}

export const DECKS: Record<DeckId, Deck> = {
  rws: {
    label: { vi: "Rider–Waite", en: "Rider–Waite" },
    imageUrl: (card) => commons("rws", card, card.file),
    art: { credit: SOURCE.art, url: SOURCE.artUrl },
  },
  // Jean Dodal, Lyon, khoảng 1701–1715 — public domain.
  marseille: {
    label: { vi: "Marseille", en: "Marseille" },
    imageUrl: (card) =>
      commons(
        "marseille",
        card,
        `Jean_Dodal_${DODAL_LETTER[card.suit]}${String(marseilleNumber(card)).padStart(2, "0")}`,
      ),
    art: {
      credit: "Jean Dodal — Tarot de Marseille (Lyon, c. 1701–1715)",
      url: "https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille_-_Jean_Dodal",
    },
  },
  office: {
    label: { vi: "Công Sở", en: "Office Life" },
    imageUrl: (card) => `/tarot-office/${card.id}.svg`,
    art: null,
  },
};

/** Tên và ý nghĩa của lá trong một bộ: bộ Công Sở có nội dung riêng. */
export function cardContent(
  deck: DeckId,
  card: TarotCard,
): { name: Meaning; up: Meaning; rev: Meaning | null } {
  if (deck === "office") return OFFICE[card.id];
  return {
    name: { vi: card.nameVi, en: card.name },
    up: card.up,
    rev: card.rev,
  };
}

/** Lá phụ của bộ Công Sở gọi theo chất mới, vd. "Ba Rắn Độc"; lá chính thì không có. */
export const officePlace = ({ id, suit }: TarotCard) =>
  suit === "major" ? null : placeName(Number(id.slice(-2)), OFFICE_SUITS[suit]);

/** Số La Mã; bài cổ viết cộng dồn: IIII, VIIII. */
const roman = (n: number, old: boolean) =>
  "X".repeat(n / 10) +
  (old
    ? "V".repeat((n % 10) / 5) + "I".repeat(n % 5)
    : " I II III IV V VI VII VIII IX".split(" ")[n % 10]);

/** Số ghi trên lá; Kẻ Khờ của bộ Marseille và các lá hình thì không có. */
export function cardNumber(deck: DeckId, card: TarotCard) {
  const n =
    deck === "marseille" ? marseilleNumber(card) : Number(card.id.slice(-2));
  if (card.suit !== "major") {
    if (deck === "office")
      return "A23456789".at(n - 1) ?? ["10", ..."PNQK"][n - 10];
    return n > 10 ? "" : roman(n, deck === "marseille");
  }
  return n ? roman(n, deck === "marseille") : deck === "marseille" ? "" : "0";
}

const SWAPPED = DECK.map(
  (c) => DECK[c.id === "m08" ? 11 : c.id === "m11" ? 8 : INDEX.get(c.id)!],
);

/** Cả bộ xếp theo đúng số ghi trên bài. */
export const inOrder = (deck: DeckId) =>
  deck === "marseille" ? SWAPPED : DECK;

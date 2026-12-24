import type { Meaning, TarotCard } from "./tarot-data";
import type { Lang, TableId } from "./settings";

type Text = {
  settings: string;
  language: string;
  table: string;
  tables: Record<TableId, string>;
  chooseDeck: string;
  shuffle: string;
  shuffleAll: string;
  openFan: string;
  closeFan: string;
  drawOne: string;
  flip: string;
  seeMeaning: string;
  close: string;
  upright: string;
  reversed: string;
  noReversed: string;
  /** Ghi sau tên Waite, vd. để nói đây là bản dịch. */
  citeNote: string;
  otherDeckNote: string;
  art: string;
};

export const LANG_LABEL: Record<Lang, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

export const TEXT: Record<Lang, Text> = {
  vi: {
    settings: "Cài đặt",
    language: "Ngôn ngữ",
    table: "Nền bàn",
    tables: {
      wood: "Gỗ",
      felt: "Nỉ xanh",
      velvet: "Nhung đêm",
      stone: "Đá đen",
    },
    chooseDeck: "Chọn bộ bài",
    shuffle: "Xáo lại",
    shuffleAll: "Xáo lại cả bộ",
    openFan: "Xòe bộ bài",
    closeFan: "Gập bộ bài",
    drawOne: "Bốc một lá",
    flip: "Lật lá bài",
    seeMeaning: "xem ý nghĩa",
    close: "Đóng",
    upright: "Xuôi",
    reversed: "Ngược",
    noReversed: "Waite không ghi nghĩa ngược cho lá này. Nghĩa xuôi:",
    citeNote: " (bản dịch)",
    otherDeckNote: ", viết cho bộ Rider–Waite–Smith",
    art: "Tranh",
  },
  en: {
    settings: "Settings",
    language: "Language",
    table: "Table",
    tables: {
      wood: "Wood",
      felt: "Green felt",
      velvet: "Night velvet",
      stone: "Black stone",
    },
    chooseDeck: "Choose a deck",
    shuffle: "Shuffle",
    shuffleAll: "Shuffle the whole deck",
    openFan: "Fan out the deck",
    closeFan: "Close the deck",
    drawOne: "Draw a card",
    flip: "Turn the card over",
    seeMeaning: "see its meaning",
    close: "Close",
    upright: "Upright",
    reversed: "Reversed",
    noReversed: "Waite gives no reversed meaning for this card. Upright:",
    citeNote: "",
    otherDeckNote: ", written for the Rider–Waite–Smith deck",
    art: "Art",
  },
};

export const cardName = (card: TarotCard, lang: Lang) =>
  lang === "vi" ? card.nameVi : card.name;

export const meaningText = (m: Meaning, lang: Lang) => m[lang];

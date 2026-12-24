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
  /** Bộ Công Sở: chỗ của lá trong bộ (lá chính thì không có) và tên lá gốc. */
  forFun: (place: string | null, original: string) => string;
  art: string;
  originalArt: string;
  /** Nhãn trong phòng 3D. */
  tapDeck: string;
  /** Tên thứ tiếng còn lại, viết bằng chính thứ tiếng đó. */
  otherLang: string;
  back: string;
  changeTable: string;
  /** Kệ sách. */
  books: string;
  allCards: string;
  mainCards: string;
  /** Bộ Công Sở: chất này đứng vào chỗ của chất nào. */
  insteadOf: (suit: string) => string;
  source: string;
  contents: string;
  previousPage: string;
  nextPage: string;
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
    forFun: (place, original) =>
      `${place ? `${place}, viết` : "Viết"} cho vui theo lá ${original}`,
    art: "Tranh",
    originalArt: "vẽ riêng cho trang này",
    tapDeck: "Chạm để xòe bài",
    otherLang: "English",
    back: "Về bàn",
    changeTable: "Đổi nền bàn",
    books: "Đọc sách",
    allCards: "78 lá bài",
    mainCards: "22 lá chính",
    insteadOf: (suit) => `Thay ${suit}`,
    source: "Nguồn",
    contents: "Mục lục",
    previousPage: "Trang trước",
    nextPage: "Trang sau",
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
    forFun: (place, original) =>
      place
        ? `${place}, written for fun after the ${original}`
        : `Written for fun after ${original}`,
    art: "Art",
    originalArt: "drawn for this site",
    tapDeck: "Tap to fan the deck",
    otherLang: "Tiếng Việt",
    back: "Back to the table",
    changeTable: "Change the table",
    books: "Read the books",
    allCards: "78 cards",
    mainCards: "22 main cards",
    insteadOf: (suit) => `For ${suit}`,
    source: "Source",
    contents: "Contents",
    previousPage: "Previous page",
    nextPage: "Next page",
  },
};

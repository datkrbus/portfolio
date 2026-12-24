import type { DeckId } from "./settings";
import type { Meaning, Suit } from "./tarot-data";

type Link = { name: string; url: string };

const WIKI = "https://en.wikipedia.org/wiki/";

/** Mỗi bộ bài có một cuốn sách trên kệ; đây là trang mở đầu của nó. */
export const BOOKS: Record<DeckId, { story: Meaning; sources: Link[] }> = {
  rws: {
    story: {
      vi: "Ra đời ở Anh năm 1909: A. E. Waite lên ý tưởng, Pamela Colman Smith vẽ, nhà William Rider & Son phát hành. Trước đó lá phụ hầu như chỉ xếp hình gậy, cốc, kiếm, tiền; bộ này vẽ cho mỗi lá một cảnh riêng.",
      en: "Published in England in 1909 by William Rider & Son, drawn by Pamela Colman Smith to A. E. Waite's instructions. Before it, the small cards mostly just lined up their wands, cups, swords and coins; here each one gets a scene of its own.",
    },
    sources: [
      {
        name: "Rider–Waite Tarot",
        url: `${WIKI}Rider%E2%80%93Waite_Tarot`,
      },
    ],
  },
  marseille: {
    story: {
      vi: "Kiểu bài rất phổ biến ở Pháp thế kỷ 17 và 18, hồi đó dùng để chơi bài. Bộ ở đây do Jean Dodal làm tại Lyon, khoảng 1701–1715. Lá phụ chỉ xếp hình chất, không có cảnh. Công Lý mang số VIII và Sức Mạnh số XI, ngược với Rider–Waite.",
      en: "A pattern very popular in France in the 17th and 18th centuries, when it was used for playing cards. This one was made by Jean Dodal in Lyon, about 1701–1715. The small cards show only their suit signs, with no scenes. Justice is VIII and Strength is XI, the other way round from Rider–Waite.",
    },
    sources: [
      { name: "Tarot of Marseilles", url: `${WIKI}Tarot_of_Marseilles` },
      {
        name: "Jean Dodal",
        url: "https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille_-_Jean_Dodal",
      },
    ],
  },
  office: {
    story: {
      vi: "Viết và vẽ riêng cho trang này, cho vui. Bối cảnh là công sở Việt Nam, tên lá là những câu ai đi làm cũng từng nghe. Thứ tự và tinh thần từng lá vẫn theo bộ Rider–Waite.",
      en: "Written and drawn for this site, just for fun. The setting is a Vietnamese office, and the card names are lines everyone there has heard. Each card keeps the place and the spirit of its Rider–Waite original.",
    },
    sources: [],
  },
};

/** Mỗi chất nói về điều gì, theo bảng ở trang Minor Arcana. */
export const STANDS_FOR: Record<Suit, Meaning> = {
  major: {
    vi: "Những chặng lớn của đời người",
    en: "The great stages of life",
  },
  wands: { vi: "Lửa: ý chí, sáng tạo", en: "Fire: will and creativity" },
  cups: { vi: "Nước: tình cảm", en: "Water: emotions and love" },
  swords: { vi: "Khí: lý trí", en: "Air: reason" },
  pentacles: { vi: "Đất: của cải, công việc", en: "Earth: possessions, work" },
};

export const OFFICE_YEAR: Meaning = {
  vi: "Một năm đi làm, từ ngày đầu tới Tết",
  en: "A year at work, from day one to Tết",
};

export const SUITS_SOURCE: Link = {
  name: "Minor Arcana",
  url: `${WIKI}Minor_Arcana`,
};

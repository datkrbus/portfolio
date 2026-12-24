import { useState } from "react";
import { BOOKS, OFFICE_YEAR, STANDS_FOR, SUITS_SOURCE } from "./books";
import { cardContent, cardNumber, DECKS, inOrder } from "./decks";
import { TEXT } from "./i18n";
import { OFFICE_SUITS } from "./office-data";
import type { DeckId, Lang } from "./settings";
import { SUITS, type MinorSuit } from "./tarot-data";
import styles from "./meaning.module.css";

const GROUPS = ["major", ...(Object.keys(SUITS) as MinorSuit[])] as const;

/** Trang mở đầu của cuốn sách về một bộ bài: gốc gác, cách xếp, rồi mục lục. */
export default function Book({
  id,
  deck,
  lang,
  onPage,
}: {
  /** id của tiêu đề, để hộp thoại lấy làm tên. */
  id: string;
  deck: DeckId;
  lang: Lang;
  onPage(page: number): void;
}) {
  const t = TEXT[lang];
  const { story, sources } = BOOKS[deck];
  const office = deck === "office";
  const cards = inOrder(deck);
  /** Những phần đã mở ra; danh sách lá chỉ dựng khi cần cho nhẹ. */
  const [seen, setSeen] = useState<string[]>([]);
  return (
    <div>
      <h2 id={id} className={styles.name}>
        {DECKS[deck].label[lang]}
      </h2>
      <p className={styles.text}>{story[lang]}</p>

      <div className={styles.contents}>
        {GROUPS.map((suit) => {
          const minor = suit === "major" ? null : suit;
          const about = STANDS_FOR[suit][lang];
          return (
            <details key={suit} name="contents">
              <summary onClick={() => setSeen((s) => [...s, suit])}>
                {minor
                  ? (office ? OFFICE_SUITS : SUITS)[minor][lang]
                  : t.mainCards}
                <small>
                  {!office
                    ? about
                    : minor
                      ? `${t.insteadOf(SUITS[minor][lang])} · ${about}`
                      : OFFICE_YEAR[lang]}
                </small>
              </summary>
              {seen.includes(suit) && (
                <ol>
                  {cards.map(
                    (card, i) =>
                      card.suit === suit && (
                        <li key={card.id}>
                          <button type="button" onClick={() => onPage(i)}>
                            {(!minor || office) && (
                              <span>{cardNumber(deck, card)}</span>
                            )}
                            {cardContent(deck, card).name[lang]}
                          </button>
                        </li>
                      ),
                  )}
                </ol>
              )}
            </details>
          );
        })}
      </div>

      <p className={styles.art}>
        {t.source}:{" "}
        {[...sources, SUITS_SOURCE].map(({ name, url }, i) => (
          <span key={url}>
            {i > 0 && ", "}
            <a href={url} target="_blank" rel="noreferrer">
              {name}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}

import { DECKS, cardContent, officePlace } from "./decks";
import type { Draw } from "./draw";
import { TEXT } from "./i18n";
import type { Lang } from "./settings";
import { SOURCE } from "./tarot-data";
import styles from "./meaning.module.css";

/** Tên, ý nghĩa và nguồn của một lá đã lật. */
export default function Meaning({
  id,
  draw,
  lang,
}: {
  /** id của tiêu đề, để hộp thoại lấy làm tên. */
  id: string;
  draw: Draw;
  lang: Lang;
}) {
  const t = TEXT[lang];
  const { name, up, rev } = cardContent(draw.deck, draw.card);
  const meaning = draw.reversed ? rev : up;
  const other = draw.reversed ? up : rev;
  const { art } = DECKS[draw.deck];
  return (
    <div>
      <h2 id={id} className={styles.name}>
        {name[lang]}
        {draw.reversed && <span>{t.reversed}</span>}
      </h2>

      <p className={styles.text}>
        {meaning ? meaning[lang] : `${t.noReversed} ${up[lang]}`}
      </p>
      {draw.deck === "office" ? (
        <p className={styles.cite}>
          {t.forFun(
            officePlace(draw.card)?.[lang] ?? null,
            cardContent("rws", draw.card).name[lang],
          )}
        </p>
      ) : (
        <p className={styles.cite}>
          —{" "}
          <a href={SOURCE.bookUrl} target="_blank" rel="noreferrer">
            A. E. Waite, 1910
          </a>
          {t.citeNote}
          {draw.deck !== "rws" && t.otherDeckNote}
        </p>
      )}

      {meaning && other && (
        <details className={styles.other}>
          <summary>{draw.reversed ? t.upright : t.reversed}</summary>
          <p>{other[lang]}</p>
        </details>
      )}
      <p className={styles.art}>
        {t.art}:{" "}
        {art ? (
          <a href={art.url} target="_blank" rel="noreferrer">
            {art.credit}
          </a>
        ) : (
          t.originalArt
        )}
      </p>
    </div>
  );
}

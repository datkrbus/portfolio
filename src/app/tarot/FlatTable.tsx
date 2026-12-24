"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { DECKS } from "./decks";
import { ALL_IDS, cardName, drawCard, fullName, type Draw } from "./draw";
import { LANG_LABEL, TEXT } from "./i18n";
import {
  DECK_IDS,
  LANGS,
  TABLES,
  getSettings,
  saveSettings,
  useSettings,
  type DeckId,
  type Lang,
} from "./settings";
import Meaning from "./Meaning";
import { DECK } from "./tarot-data";
import { shuffled } from "./tarot-random";
import { TableEngine } from "./table-engine";
import styles from "./tarot.module.css";

function CardImage({
  draw,
  lang,
  alt,
}: {
  draw: Draw;
  lang: Lang;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  const rev = draw.reversed ? "" : undefined;
  if (failed) {
    return (
      <span className={styles.fallback} data-reversed={rev}>
        {cardName(draw, lang)}
      </span>
    );
  }
  const img = (
    <img
      src={DECKS[draw.deck].imageUrl(draw.card)}
      alt={alt}
      className={styles.img}
      data-deck={draw.deck}
      data-reversed={rev}
      draggable={false}
      decoding="async"
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
    />
  );
  // Tranh bộ Công Sở để trống dải tên, vì tên đổi theo ngôn ngữ.
  if (draw.deck !== "office") return img;
  return (
    <span className={styles.named} data-reversed={rev}>
      {img}
      <span aria-hidden="true">{cardName(draw, lang)}</span>
    </span>
  );
}

/** Nhóm nút chọn một trong nhiều. */
function Choice<T extends string>({
  label,
  options,
  value,
  onPick,
  name,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
  name: (v: T) => string;
}) {
  return (
    <span className={styles.choice} role="group" aria-label={label}>
      {options.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => {
            if (v !== value) onPick(v);
          }}
        >
          {name(v)}
        </button>
      ))}
    </span>
  );
}

/** memo: bốc hay lật một lá chỉ render lại đúng lá đó, không phải cả 78 lá. */
const TableCard = memo(function TableCard({
  id,
  draw,
  lang,
  onKey,
}: {
  id: string;
  draw: Draw | undefined;
  lang: Lang;
  onKey: (id: string) => void;
}) {
  return (
    // div thay vì <button>: khi 20–30 lá cùng chuyển động, trình duyệt tính lại
    // style cho <button> chậm hơn hàng chục lần.
    <div
      role="button"
      data-card={id}
      data-drawn={draw ? "" : undefined}
      data-open={draw?.open ? "" : undefined}
      className={styles.card}
      tabIndex={draw ? 0 : -1}
      aria-hidden={!draw}
      aria-label={
        draw?.open
          ? `${fullName(draw, lang)} — ${TEXT[lang].seeMeaning}`
          : TEXT[lang].flip
      }
      // Chuột/cảm ứng do TableEngine xử lý; ở đây chỉ nhận bàn phím/trình đọc màn hình.
      onClick={(e) => {
        if (e.detail === 0) onKey(id);
      }}
      onKeyDown={(e) => {
        if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
        e.preventDefault();
        onKey(id);
      }}
    >
      <span className={styles.shadow} />
      <span className={styles.lens}>
        <span className={styles.flipper}>
          <span className={`${styles.face} ${styles.back}`} />
          {draw && (
            <span className={`${styles.face} ${styles.front}`}>
              <CardImage draw={draw} lang={lang} alt="" />
            </span>
          )}
        </span>
      </span>
    </div>
  );
});

/** Bàn bài phẳng: dùng khi máy không chạy được phòng 3D. */
export default function FlatTable({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  /** Những lá đang nằm trên bàn. Vị trí của chúng do TableEngine giữ. */
  const [drawn, setDrawn] = useState<Record<string, Draw>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [fanned, setFanned] = useState(false);
  const { lang, table, deck } = useSettings();
  /** Bộ đang được gom lại khi đổi bộ: mặt lưng chỉ đổi khi bài đã vào hết chồng. */
  const [leaving, setLeaving] = useState<DeckId | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const decksRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const engine = useRef<TableEngine | null>(null);
  const backdropDown = useRef(false);

  useEffect(() => {
    const table = new TableEngine(stageRef.current!, shuffled(ALL_IDS), {
      onDraw(id) {
        const draw = drawCard(getSettings().deck, id);
        setDrawn((d) => ({ ...d, [id]: draw }));
      },
      onReturn(id) {
        setDrawn((d) => {
          const rest = { ...d };
          delete rest[id];
          return rest;
        });
      },
      onFlip(id) {
        setDrawn((d) => ({ ...d, [id]: { ...d[id], open: true } }));
      },
      onSelect: setSelected,
      onFanned: setFanned,
    });
    engine.current = table;
    return () => table.dispose();
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (selected !== null && !dlg.open) {
      dlg.showModal();
      dlg.querySelector("article")?.focus();
    }
    if (selected === null && dlg.open) dlg.close();
  }, [selected]);

  const tapByKey = useCallback((id: string) => engine.current?.tap(id), []);

  /** Gom bài, xáo lại; nếu `to` khác bộ hiện tại thì đổi sang bộ đó. */
  const reshuffle = (to: DeckId) => {
    // Úp hết bài lại trong lúc gom; khi đã vào chồng mới bỏ mặt trước đi.
    const ok = engine.current?.gather(shuffled(ALL_IDS), () => {
      setDrawn({});
      setLeaving(null);
    });
    if (!ok) return;
    setLeaving(deck);
    saveSettings({ deck: to });
    setDrawn((d) =>
      Object.fromEntries(
        Object.entries(d).map(([id, x]) => [id, { ...x, open: false }]),
      ),
    );
  };

  /** Mặt bàn chặn click sau khi chạm nên popover không tự đóng trên cảm ứng. */
  const closePanel = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("[popovertarget]")) return;
    for (const panel of [panelRef.current, decksRef.current])
      if (panel?.matches(":popover-open")) panel.hidePopover();
  };

  const t = TEXT[lang];
  const drawnCount = Object.keys(drawn).length;
  const left = DECK.length - drawnCount;
  const current = selected === null ? null : (drawn[selected] ?? null);

  return (
    <main
      className={`${styles.page} ${styles.surface} ${styles.look}`}
      data-deck={leaving ?? deck}
      data-table={table}
    >
      <div ref={stageRef} className={styles.stage} onPointerDown={closePanel}>
        <h1 className={styles.title}>Tarot</h1>

        <div className={styles.keys} data-ui>
          <button
            type="button"
            className={styles.btn}
            aria-expanded={fanned}
            onClick={() => engine.current?.toggleFan()}
          >
            {fanned ? t.closeFan : t.openFan}
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => engine.current?.dealOne()}
          >
            {t.drawOne}
          </button>
        </div>

        {ALL_IDS.map((id) => (
          <TableCard
            key={id}
            id={id}
            draw={drawn[id]}
            lang={lang}
            onKey={tapByKey}
          />
        ))}

        <div className={styles.bar}>
          <span className={styles.count}>
            {left} / {DECK.length}
          </span>
          <button
            type="button"
            data-ui
            className={`${styles.btn} ${styles.deckBtn}`}
            popoverTarget="tarot-decks"
            aria-label={`${t.chooseDeck}: ${DECKS[deck].label[lang]}`}
          >
            {DECKS[deck].label[lang]}
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 8l4-4 4 4" />
            </svg>
          </button>
          <button
            type="button"
            data-ui
            className={styles.btn}
            style={{ visibility: drawnCount ? undefined : "hidden" }}
            onClick={() => reshuffle(deck)}
            aria-label={t.shuffleAll}
          >
            {t.shuffle}
          </button>
        </div>

        <button
          type="button"
          data-ui
          className={styles.gear}
          popoverTarget="tarot-settings"
          aria-label={t.settings}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h9m5 0h2M4 17h2m5 0h9" />
            <circle cx="15.5" cy="7" r="2.5" />
            <circle cx="8.5" cy="17" r="2.5" />
          </svg>
        </button>
      </div>

      <div
        ref={decksRef}
        id="tarot-decks"
        popover="auto"
        className={`${styles.panel} ${styles.decks}`}
        role="dialog"
        aria-label={t.chooseDeck}
      >
        <p>{t.chooseDeck}</p>
        <div>
          {DECK_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === deck}
              onClick={() => {
                decksRef.current?.hidePopover();
                if (id !== deck) reshuffle(id);
              }}
            >
              <span className={styles.look} data-deck={id}>
                <span className={styles.back} />
              </span>
              {DECKS[id].label[lang]}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={panelRef}
        id="tarot-settings"
        popover="auto"
        className={styles.panel}
        role="dialog"
        aria-label={t.settings}
      >
        <p>{t.language}</p>
        <Choice
          label={t.language}
          options={LANGS}
          value={lang}
          onPick={(v) => saveSettings({ lang: v })}
          name={(v) => LANG_LABEL[v]}
        />
        <p>{t.table}</p>
        <div className={styles.swatches} role="group" aria-label={t.table}>
          {TABLES.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={v === table}
              onClick={() => saveSettings({ table: v })}
            >
              <span className={styles.surface} data-table={v} />
              {t.tables[v]}
            </button>
          ))}
        </div>
      </div>

      {/* Bấm ra ngoài (backdrop) để đóng; bàn phím đã có Esc + nút Đóng. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClose={() => setSelected(null)}
        onPointerDown={(e) => {
          backdropDown.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (backdropDown.current && e.target === e.currentTarget)
            setSelected(null);
        }}
        aria-labelledby="tarot-card-name"
      >
        {current && (
          <article className={styles.meaningCard} tabIndex={-1}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setSelected(null)}
              aria-label={t.close}
            >
              ×
            </button>
            <div className={styles.dialogImg}>
              <CardImage
                draw={current}
                lang={lang}
                alt={fullName(current, lang)}
              />
            </div>
            <Meaning id="tarot-card-name" draw={current} lang={lang} />
          </article>
        )}
      </dialog>
    </main>
  );
}

"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { DECK, SOURCE, imageUrl, type TarotCard } from "./tarot-data";
import { randomInt, shuffled } from "./tarot-random";
import { TableEngine } from "./table-engine";
import styles from "./tarot.module.css";

type Draw = { card: TarotCard; reversed: boolean; open: boolean };

const ALL_IDS = DECK.map((c) => c.id);
const BY_ID = new Map(DECK.map((c) => [c.id, c]));

function CardImage({ draw, alt }: { draw: Draw; alt: string }) {
  const [failed, setFailed] = useState(false);
  const rev = draw.reversed ? "" : undefined;
  if (failed) {
    return (
      <span className={styles.fallback} data-reversed={rev}>
        {draw.card.name}
      </span>
    );
  }
  return (
    <img
      src={imageUrl(draw.card)}
      alt={alt}
      className={styles.img}
      data-reversed={rev}
      draggable={false}
      decoding="async"
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
    />
  );
}

const fullName = (d: Draw) =>
  `${d.card.name}${d.reversed ? " (reversed)" : ""}`;

/** memo: bốc hay lật một lá chỉ render lại đúng lá đó, không phải cả 78 lá. */
const TableCard = memo(function TableCard({
  id,
  draw,
  onKey,
}: {
  id: string;
  draw: Draw | undefined;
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
      aria-label={draw?.open ? `${fullName(draw)} — xem ý nghĩa` : "Lật lá bài"}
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
              <CardImage draw={draw} alt="" />
            </span>
          )}
        </span>
      </span>
    </div>
  );
});

export default function TarotApp() {
  /** Những lá đang nằm trên bàn. Vị trí của chúng do TableEngine giữ. */
  const [drawn, setDrawn] = useState<Record<string, Draw>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [fanned, setFanned] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const engine = useRef<TableEngine | null>(null);
  const backdropDown = useRef(false);

  useEffect(() => {
    const table = new TableEngine(stageRef.current!, shuffled(ALL_IDS), {
      onDraw(id) {
        const draw = {
          card: BY_ID.get(id)!,
          reversed: randomInt(2) === 1,
          open: false,
        };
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
    if (selected !== null && !dlg.open) dlg.showModal();
    if (selected === null && dlg.open) dlg.close();
  }, [selected]);

  const tapByKey = useCallback((id: string) => engine.current?.tap(id), []);

  const reshuffle = () => {
    // Úp hết bài lại trong lúc gom; khi đã vào chồng mới bỏ mặt trước đi.
    const ok = engine.current?.gather(shuffled(ALL_IDS), () => setDrawn({}));
    if (ok)
      setDrawn((d) =>
        Object.fromEntries(
          Object.entries(d).map(([id, x]) => [id, { ...x, open: false }]),
        ),
      );
  };

  const drawnCount = Object.keys(drawn).length;
  const left = DECK.length - drawnCount;
  const current = selected === null ? null : (drawn[selected] ?? null);
  const meaning = current
    ? current.reversed
      ? current.card.rev
      : current.card.up
    : null;
  const other = current
    ? current.reversed
      ? current.card.up
      : current.card.rev
    : null;

  return (
    <main className={styles.page}>
      <div ref={stageRef} className={styles.stage}>
        <h1 className={styles.title}>Tarot</h1>

        <div className={styles.keys} data-ui>
          <button
            type="button"
            className={styles.btn}
            aria-expanded={fanned}
            onClick={() => engine.current?.toggleFan()}
          >
            {fanned ? "Gập bộ bài" : "Xòe bộ bài"}
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => engine.current?.dealOne()}
          >
            Bốc một lá
          </button>
        </div>

        {ALL_IDS.map((id) => (
          <TableCard key={id} id={id} draw={drawn[id]} onKey={tapByKey} />
        ))}

        <div className={styles.bar}>
          <span className={styles.count}>
            {left} / {DECK.length}
          </span>
          <span data-ui>
            <a href={SOURCE.bookUrl} target="_blank" rel="noreferrer">
              Waite 1910
            </a>
            {" · "}
            <a href={SOURCE.artUrl} target="_blank" rel="noreferrer">
              RWS 1909
            </a>
          </span>
          <button
            type="button"
            data-ui
            className={styles.btn}
            style={{ visibility: drawnCount ? undefined : "hidden" }}
            onClick={reshuffle}
            aria-label="Xáo lại cả bộ"
          >
            Xáo lại
          </button>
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
          <article className={styles.meaningCard}>
            <button
              type="button"
              className={styles.close}
              onClick={() => setSelected(null)}
              aria-label="Đóng"
            >
              ×
            </button>
            <div className={styles.dialogImg}>
              <CardImage draw={current} alt={fullName(current)} />
            </div>
            <div>
              <h2 id="tarot-card-name" className={styles.cardName}>
                {current.card.name}
                {current.reversed && <span>Reversed</span>}
              </h2>

              <p className={styles.meaningText}>
                {meaning
                  ? meaning.en
                  : `Waite gives no reversed meaning for this card. Upright: ${current.card.up.en}`}
              </p>
              <p className={styles.cite}>— A. E. Waite, 1910</p>

              {meaning && other && (
                <details className={styles.other}>
                  <summary>{current.reversed ? "Upright" : "Reversed"}</summary>
                  <p>{other.en}</p>
                </details>
              )}
            </div>
          </article>
        )}
      </dialog>
    </main>
  );
}

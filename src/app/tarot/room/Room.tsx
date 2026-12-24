"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Book from "../Book";
import { cardContent, DECKS, inOrder } from "../decks";
import { ALL_IDS, drawCard, fullName, type Draw } from "../draw";
import { TEXT } from "../i18n";
import Meaning from "../Meaning";
import {
  DECK_IDS,
  getSettings,
  TABLES,
  useSettings,
  type DeckId,
} from "../settings";
import { shuffled } from "../tarot-random";
import type { View } from "./camera";
import { RoomEngine, type Spot } from "./engine";
import styles from "./room.module.css";

const SAMPLE = drawCard("rws", ALL_IDS[0]);

const Chevron = ({ next = false }) => (
  <span className={styles.chevron} aria-hidden="true">
    {next ? "›" : "‹"}
  </span>
);

/**
 * Phòng bài 3D. Mọi thứ nhìn thấy nằm trong canvas do RoomEngine vẽ; ở đây chỉ có
 * nhãn chữ gắn vào đồ vật, hộp ý nghĩa, và các nút cho bàn phím/trình đọc màn hình.
 */
export default function Room({
  onReady,
  onFail,
}: {
  onReady: () => void;
  onFail: () => void;
}) {
  const [drawn, setDrawn] = useState<Record<string, Draw>>({});
  const [selected, setSelected] = useState<string | null>(null);
  /** Cuốn sách đang mở và trang đang đọc; -1 là trang tựa. */
  const [book, setBook] = useState<{ deck: DeckId; page: number } | null>(null);
  const [fanned, setFanned] = useState(false);
  const [view, setView] = useState<View>("table");
  const [ready, setReady] = useState(false);
  /** Lá vừa lật, đọc cho trình đọc màn hình. */
  const [said, setSaid] = useState<string | null>(null);
  const { lang, table, deck } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const engine = useRef<RoomEngine | null>(null);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  /** Món đồ vừa mở bằng bàn phím, để trả con trỏ về đúng chỗ khi quay lại. */
  const keyed = useRef<Spot | null>(null);

  useEffect(() => {
    let room: RoomEngine;
    try {
      room = new RoomEngine(
        canvasRef.current!,
        overlayRef.current!,
        shuffled(ALL_IDS),
        {
          onDraw: (id, draw) => setDrawn((d) => ({ ...d, [id]: draw })),
          onReturn: (id) =>
            setDrawn((d) => {
              const rest = { ...d };
              delete rest[id];
              return rest;
            }),
          onFlip: (id) => {
            setDrawn((d) => ({ ...d, [id]: { ...d[id], open: true } }));
            setSaid(id);
          },
          onSelect: setSelected,
          onRead: (deck, page) => setBook({ deck, page }),
          onFanned: setFanned,
          onCleared: () => {
            setDrawn({});
            setSaid(null);
          },
          onView: setView,
          onReady: () => {
            setReady(true);
            onReady();
          },
          onLost: onFail,
        },
      );
    } catch {
      onFail();
      return;
    }
    engine.current = room;
    return () => {
      engine.current = null;
      room.dispose();
    };
  }, [onReady, onFail]);

  const reading = selected !== null || book !== null;
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (reading && !dlg.open) {
      dlg.showModal();
      // Đọc từ đầu tờ chữ, và không làm nút Đóng sáng viền khi mở bằng tay.
      dlg.querySelector("article")?.focus();
    }
    if (!reading && dlg.open) dlg.close();
  }, [reading]);

  // Sang trang thì nút vừa bấm có thể biến mất: đưa con trỏ về tờ chữ.
  useEffect(() => {
    const dlg = dialogRef.current;
    const at = document.activeElement;
    if (dlg?.open && (!dlg.contains(at) || at?.matches(":disabled")))
      dlg.querySelector("article")?.focus();
  }, [book?.page]);

  // Đi bằng bàn phím thì con trỏ theo vào tủ, kệ sách hay ngăn kéo, rồi theo ra.
  useEffect(() => {
    const from = keyed.current;
    if (!from) return;
    const { deck: d, table: b } = getSettings();
    const to = {
      table: from,
      cabinet: `deck:${d}`,
      shelf: `book:${d}`,
      drawer: `table:${b}`,
    }[view];
    if (view === "table") keyed.current = null;
    overlayRef.current
      ?.querySelector<HTMLElement>(`[data-spot="${to}"]`)
      ?.focus();
  }, [view]);

  const close = useCallback(() => {
    setSelected(null);
    setBook(null);
    engine.current?.putBack();
  }, []);
  const turnTo = (page: number) => engine.current?.turnTo(page);

  const t = TEXT[lang];
  const pages = book && inOrder(book.deck);
  const current = book
    ? pages![book.page] && {
        deck: book.deck,
        card: pages![book.page],
        reversed: false,
        open: true,
      }
    : selected === null
      ? null
      : (drawn[selected] ?? null);

  /**
   * Nhãn gắn vào đồ vật. Chuột và ngón tay do engine lo, giống như khi chạm vào
   * chính món đồ; ở đây chỉ nhận phím Enter/Space (click có detail = 0).
   */
  const spot = (id: Spot, where: View, text: string, active?: boolean) => (
    <button
      key={id}
      type="button"
      data-spot={id}
      className={styles.spot}
      // Lúc đang tải thì để tất cả cùng dàn chữ một lượt, khỏi khựng khi mở tủ.
      hidden={ready && view !== where}
      aria-pressed={active}
      onFocus={() => engine.current?.focusSpot(id)}
      onBlur={() => engine.current?.focusSpot(null)}
      onClick={(e) => {
        if (e.detail) return;
        if (id === "cabinet" || id === "shelf" || id === "drawer")
          keyed.current = id;
        engine.current?.activate(id);
      }}
    >
      {active && "✓ "}
      {text}
    </button>
  );

  return (
    <main className={styles.page} data-ready={ready ? "" : undefined}>
      <h1 className={styles.unseen}>Tarot</h1>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      <div ref={overlayRef} className={styles.overlay}>
        <div className={styles.keys}>
          <button
            type="button"
            aria-expanded={fanned}
            onClick={() => engine.current?.toggleFan()}
          >
            {fanned ? t.closeFan : t.openFan}
          </button>
          <button type="button" onClick={() => engine.current?.dealOne()}>
            {t.drawOne}
          </button>
        </div>

        {Object.entries(drawn).map(([id, d]) => (
          <button
            key={id}
            type="button"
            data-key={id}
            className={styles.focus}
            aria-label={
              d.open ? `${fullName(d, lang)} — ${t.seeMeaning}` : t.flip
            }
            onFocus={() => engine.current?.focusCard(id)}
            onBlur={() => engine.current?.focusCard(null)}
            onClick={() => engine.current?.tap(id)}
          />
        ))}

        <span data-spot="pile" className={styles.spot} aria-hidden="true">
          {t.tapDeck}
        </span>
        {spot("cabinet", "table", t.chooseDeck)}
        {spot("globe", "table", t.otherLang)}
        {spot("shelf", "table", t.books)}
        {spot("bell", "table", t.shuffle)}
        {spot("drawer", "table", t.changeTable)}
        {DECK_IDS.map((id) =>
          spot(`deck:${id}`, "cabinet", DECKS[id].label[lang], id === deck),
        )}
        {DECK_IDS.map((id) =>
          spot(`book:${id}`, "shelf", DECKS[id].label[lang]),
        )}
        {TABLES.map((id) =>
          spot(`table:${id}`, "drawer", t.tables[id], id === table),
        )}

        <button
          type="button"
          className={styles.back}
          hidden={view === "table" || !!book}
          onClick={() => engine.current?.back()}
        >
          <Chevron />
          {t.back}
        </button>
      </div>

      <p className={styles.unseen} role="status">
        {said && drawn[said]?.open ? fullName(drawn[said], lang) : ""}
      </p>

      {/* Dàn chữ lần đầu tốn cả chục mili giây vì phải nạp từng cỡ phông, nên làm
          nháp trong lúc màn hình còn che; nhờ vậy hộp ý nghĩa mở ra không khựng.
          Tờ nháp có chữ tràn ra ngoài như trang sách, để lần cuộn đầu cũng êm. */}
      {!ready && (
        <div className={styles.rehearsal} aria-hidden="true" inert>
          <div className={styles.sheet} data-book="">
            <div className={styles.scroll}>
              <Meaning id="tarot-rehearsal" draw={SAMPLE} lang={lang} />
              <Book
                id="book-rehearsal"
                deck="rws"
                lang={lang}
                onPage={turnTo}
              />
            </div>
            <div className={styles.pages}>
              <button type="button">{t.contents}</button>
            </div>
          </div>
        </div>
      )}

      {/* Chạm ra ngoài để cất lá bài hay cuốn sách; bàn phím đã có Esc và nút Đóng. */}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClose={close}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (book && step) turnTo(book.page + step);
        }}
        onPointerDown={(e) => {
          const outside = e.target === e.currentTarget;
          // Trên tờ chữ thì chuột dùng để bôi đen, chỉ ngón tay mới lật trang.
          if (book && (outside || e.pointerType !== "mouse"))
            engine.current?.holdPage(e.clientX, e.clientY, e.timeStamp);
          press.current = outside
            ? { x: e.clientX, y: e.clientY, moved: false }
            : null;
        }}
        onPointerMove={(e) => {
          if (book)
            return engine.current?.dragPage(e.clientX, e.clientY, e.timeStamp);
          // Lá bài nghiêng theo ngón tay hoặc con trỏ.
          const p = press.current;
          if (e.pointerType !== "mouse" && !p) return;
          if (e.target !== e.currentTarget) return;
          const x0 = p?.x ?? innerWidth * 0.34;
          const y0 = p?.y ?? innerHeight * 0.5;
          const dx = e.clientX - x0;
          const dy = e.clientY - y0;
          if (p && Math.hypot(dx, dy) > 8) p.moved = true;
          engine.current?.tiltCard(dx / 170, dy / 170);
        }}
        onPointerUp={(e) => {
          const p = press.current;
          press.current = null;
          const outside = !!p && e.target === e.currentTarget;
          if (book) {
            if (engine.current?.dropPage(e.clientX, e.timeStamp, true, outside))
              close();
          } else if (outside && !p.moved) close();
          else if (e.pointerType !== "mouse") engine.current?.tiltCard(0, 0);
        }}
        onPointerCancel={(e) => {
          press.current = null;
          if (book) engine.current?.dropPage(e.clientX, e.timeStamp, false);
          engine.current?.tiltCard(0, 0);
        }}
        aria-labelledby="tarot-card-name"
      >
        {(current || book) && (
          <article
            className={styles.sheet}
            data-book={book ? "" : undefined}
            tabIndex={-1}
          >
            <button
              type="button"
              className={styles.close}
              onClick={close}
              aria-label={t.close}
            >
              ×
            </button>
            <div className={styles.scroll} key={book?.page}>
              {current ? (
                <Meaning id="tarot-card-name" draw={current} lang={lang} />
              ) : (
                <Book
                  id="tarot-card-name"
                  deck={book!.deck}
                  lang={lang}
                  onPage={turnTo}
                />
              )}
            </div>
            {book && (
              <div className={styles.pages}>
                <p className={styles.unseen} role="status">
                  {(current ? cardContent(current.deck, current.card) : null)
                    ?.name[lang] ?? DECKS[book.deck].label[lang]}
                </p>
                <button
                  type="button"
                  aria-label={t.previousPage}
                  disabled={book.page < 0}
                  onClick={() => turnTo(book.page - 1)}
                >
                  <Chevron />
                </button>
                <button
                  type="button"
                  disabled={book.page < 0}
                  onClick={() => turnTo(-1)}
                >
                  {t.contents}
                </button>
                <button
                  type="button"
                  aria-label={t.nextPage}
                  disabled={book.page === pages!.length - 1}
                  onClick={() => turnTo(book.page + 1)}
                >
                  <Chevron next />
                </button>
              </div>
            )}
          </article>
        )}
      </dialog>
    </main>
  );
}

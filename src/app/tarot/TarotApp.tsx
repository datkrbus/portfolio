"use client";

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { useSettings } from "./settings";
import styles from "./loading.module.css";

const Room = lazy(() => import("./room/Room"));
const FlatTable = lazy(() => import("./FlatTable"));

type Mode = "wait" | "room" | "flat";

let mode: Mode = "wait";
const listeners = new Set<() => void>();

/** Phòng 3D cần WebGL 2 chạy bằng card đồ hoạ thật; không có thì dùng bàn phẳng. */
function detect(): Mode {
  if (mode !== "wait") return mode;
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  } catch {
    // Trình duyệt chặn WebGL.
  }
  mode = gl ? "room" : "flat";
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return mode;
}

function goFlat() {
  mode = "flat";
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export default function TarotApp() {
  const now = useSyncExternalStore(subscribe, detect, () => "wait" as const);
  const { lang } = useSettings();
  /** Phòng đã sáng hẳn và che kín màn chờ. */
  const [lit, setLit] = useState(false);
  const onReady = useCallback(() => {
    setTimeout(() => setLit(true), 1200);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <>
      {/* Màn chờ nằm dưới cùng từ lúc mở trang tới khi phòng sáng lên che nó đi,
          nên tên trang thở liền mạch chứ không tắt giữa chừng. */}
      <div className={styles.page}>{!lit && <h1>Tarot</h1>}</div>
      <Suspense>
        {now === "room" && <Room onReady={onReady} onFail={goFlat} />}
        {now === "flat" && <FlatTable onReady={onReady} />}
      </Suspense>
    </>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import styles from "./CopyButton.module.css";

type CopyButtonProps = { kind: "code" } | { kind: "heading"; headingId: string };
type CopyStatus = "idle" | "success" | "error";
const feedbackDuration = 2000;
const subscribeToHydration = () => () => {};
const getClientReady = () => true;
const getServerReady = () => false;

function CopyIcon({ kind, status }: { kind: CopyButtonProps["kind"]; status: CopyStatus }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {status === "success" ? <path d="m5 12 4 4L19 6" />
        : status === "error" ? <><circle cx="12" cy="12" r="9" /><path d="M12 8v4m0 4h.01" /></>
        : kind === "heading" ? <path d="m10 13 4-4m-6 7-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1" />
        : <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>}
    </svg>
  );
}

function getCopyText(props: CopyButtonProps, button: HTMLButtonElement) {
  if (props.kind === "heading") {
    const url = new URL(window.location.href);
    url.hash = encodeURIComponent(props.headingId);
    return url.href;
  }

  const block = button.closest("[data-copy-code]");
  const pre = block?.querySelector("pre");
  return (pre?.querySelector("code") ?? pre)?.textContent;
}

export default function CopyButton(props: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const ready = useSyncExternalStore(subscribeToHydration, getClientReady, getServerReady);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    if (pending.current) return;

    pending.current = true;
    window.clearTimeout(timer.current);
    setStatus("idle");

    let result: CopyStatus = "error";
    try {
      const text = getCopyText(props, event.currentTarget);
      if (text != null && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        result = "success";
      }
    } catch {
      // 클립보드 API를 지원하는 브라우저도 접근을 거부할 수 있습니다.
    } finally {
      pending.current = false;
    }

    if (mounted.current) {
      setStatus(result);
      timer.current = window.setTimeout(() => setStatus("idle"), feedbackDuration);
    }
  }

  const isCode = props.kind === "code";
  const label = isCode ? "Copy code" : "Copy heading link";
  const announcement = status === "success" ? (isCode ? "Code copied." : "Heading link copied.")
    : status === "error" ? "Copy failed. Clipboard access is unavailable." : "";

  return (
    <span className={isCode ? styles.code : styles.heading}>
      <button type="button" className={styles.button} aria-label={label}
        title={announcement || label} disabled={!ready} onClick={copy}>
        <CopyIcon kind={props.kind} status={status} />
      </button>
      <span className={styles.announcement} role="status">{announcement}</span>
    </span>
  );
}

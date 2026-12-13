"use client";

import { useEffect, useRef, useState } from "react";
import { contactEmail } from "../data/footerlinks";

export default function CopyEmail() {
  const [message, setMessage] = useState("");
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(contactEmail);
      setMessage("Email copied");
    } catch {
      setMessage("Select and copy the email address");
    }
    timeout.current = setTimeout(() => setMessage(""), 2400);
  }

  return (
    <button className="copy-email" type="button" aria-label="Copy email address" onClick={copy}>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
        <rect x="7" y="7" width="10" height="11" rx="1" />
        <path d="M4 14H2V2H13V4" />
      </svg>
      <span role="status">{message}</span>
    </button>
  );
}

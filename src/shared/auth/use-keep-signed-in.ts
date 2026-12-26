"use client";

import { useEffect } from "react";

import { authClient } from "./auth-client";

async function extendSession() {
  try {
    await authClient.getSession();
  } catch {
    // Offline: the next visit extends it
  }
}

/** Only this request can extend the session: a page's render can't set cookies. */
export function useKeepSignedIn() {
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void extendSession();
    };
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);
}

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

/**
 * Extends the session on each visit. Only this request can: a page's render can't set cookies, and
 * the server moves the cookie's end together with the session's.
 */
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

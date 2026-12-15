import { useEffect } from "react";

export const CATEGORIES = ["Food and Drinks", "Night Life", "Active Life", "Arts and Entertainment", "Shopping", "Wellness", "Other"];
export const COSTS = ["$", "$$", "$$$", "$$$$", "$$$$$"];

export const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · Crawl` : "Crawl: plan your next outing, stop by stop";
  }, [title]);
};

export const byVotes = (a, b) => b.votecount - a.votecount || (b.createdAt || "").localeCompare(a.createdAt || "");

// "1 stop", "3 stops"
export const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Links typed in by users: only real web addresses are allowed through.
export const webAddress = (text) => {
  if (!text?.trim()) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text.trim()) ? text.trim() : `https://${text.trim()}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch (e) {
    return null;
  }
};

export const matches = (search, ...texts) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const all = texts.join(" ").toLowerCase();
  return words.every((word) => all.includes(word));
};

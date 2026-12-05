import { QUESTS } from "./quests";

const KEY = "logicquest.progress.v1";

export function getSolved() {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function isSolved(id) {
  return getSolved().includes(id);
}

export function markSolved(id) {
  if (typeof window === "undefined") return;
  const set = new Set(getSolved());
  set.add(id);
  window.localStorage.setItem(KEY, JSON.stringify([...set]));
}

export function isUnlocked(quest) {
  const index = QUESTS.findIndex((q) => q.id === quest.id);
  if (index <= 0) return true;
  const solved = getSolved();
  return solved.includes(quest.id) || solved.includes(QUESTS[index - 1].id);
}
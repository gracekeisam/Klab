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
  if (quest.n === 1) return true;
  const prev = getSolved();
  return prev.includes(quest.id) || quest.n === 2 ? true : prev.length > 0;
}
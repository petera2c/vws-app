const TEST_VENT_PATTERNS = [
  /this is a test vent from the migration check/i,
  /^\s*test(ing)?\s*$/i,
];

const NSFW_PATTERN = /\bnsfw\b/i;

const MIN_INDEXABLE_CHARS = 80;
const MIN_INDEXABLE_WORDS = 12;

const combinedText = (title?: string, description?: string) =>
  [title || "", description || ""].join(" ").replace(/\s+/g, " ").trim();

export const isTestVent = (title?: string, description?: string) => {
  const text = combinedText(title, description);
  return TEST_VENT_PATTERNS.some((pattern) => pattern.test(text));
};

export const isNsfwVent = (
  title?: string,
  description?: string,
  tags?: unknown
) => {
  if (NSFW_PATTERN.test(title || "") || NSFW_PATTERN.test(description || ""))
    return true;
  if (!Array.isArray(tags)) return false;
  return tags.some((tag) => typeof tag === "string" && NSFW_PATTERN.test(tag));
};

export const isThinVent = (title?: string, description?: string) => {
  const text = combinedText(title, description);
  if (!text) return true;
  const words = text.split(" ").filter(Boolean);
  return text.length < MIN_INDEXABLE_CHARS || words.length < MIN_INDEXABLE_WORDS;
};

export const ventIndexIssue = (
  title?: string,
  description?: string,
  tags?: unknown
) => {
  if (isTestVent(title, description)) return "test";
  if (isNsfwVent(title, description, tags)) return "nsfw";
  if (isThinVent(title, description)) return "thin";
  return null;
};

export const isIndexableVent = (
  title?: string,
  description?: string,
  tags?: unknown
) => ventIndexIssue(title, description, tags) === null;

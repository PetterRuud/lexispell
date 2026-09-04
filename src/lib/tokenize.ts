export type Token = {
  word: string;
  start: number;
  end: number;
};

const WORD = /[\p{L}\p{M}']+/gu;

function shouldSkip(word: string) {
  if (word.length < 2) {
    return true;
  }
  if (/^https?:\/\//i.test(word) || word.includes("@")) {
    return true;
  }
  if (/^\p{Lu}+$/u.test(word) && word.length <= 4) {
    return true;
  }
  return false;
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  for (const match of text.matchAll(WORD)) {
    const word = match[0];
    if (shouldSkip(word)) {
      continue;
    }
    tokens.push({
      word,
      start: match.index,
      end: match.index + word.length,
    });
  }
  return tokens;
}

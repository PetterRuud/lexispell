import type { LanguageCode } from "@/lib/languages";

export type SpellIssue = {
  word: string;
  start: number;
  end: number;
};

type WorkerResponse =
  | { id: number; type: "ready"; language: LanguageCode }
  | { id: number; type: "issues"; issues: SpellIssue[] }
  | { id: number; type: "suggestions"; word: string; suggestions: string[] }
  | { id: number; type: "added"; word: string }
  | { id: number; type: "error"; message: string };

type Pending = {
  resolve: (value: WorkerResponse) => void;
  reject: (error: Error) => void;
};

const PERSONAL_KEY = "lexispell-personal-words";

export function readPersonalWords(): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(PERSONAL_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function storePersonalWord(word: string) {
  const next = Array.from(new Set([...readPersonalWords(), word]));
  window.localStorage.setItem(PERSONAL_KEY, JSON.stringify(next));
}

export function removePersonalWord(word: string) {
  const next = readPersonalWords().filter((item) => item !== word);
  if (next.length === 0) {
    window.localStorage.removeItem(PERSONAL_KEY);
    return;
  }
  window.localStorage.setItem(PERSONAL_KEY, JSON.stringify(next));
}

export class HunspellClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, Pending>();

  private ensureWorker() {
    if (this.worker) {
      return this.worker;
    }
    this.worker = new Worker(
      new URL("../workers/hunspell.worker.ts", import.meta.url),
      { type: "module" },
    );
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const pending = this.pending.get(event.data.id);
      if (!pending) {
        return;
      }
      this.pending.delete(event.data.id);
      if (event.data.type === "error") {
        pending.reject(new Error(event.data.message));
        return;
      }
      pending.resolve(event.data);
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || "Hunspell worker failed");
      for (const pending of this.pending.values()) {
        pending.reject(error);
      }
      this.pending.clear();
    };
    return this.worker;
  }

  private request(payload: object) {
    const id = this.nextId++;
    const worker = this.ensureWorker();
    return new Promise<WorkerResponse>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      worker.postMessage({ id, ...payload });
    });
  }

  async load(language: LanguageCode) {
    const response = await this.request({
      type: "load",
      language,
      extraWords: readPersonalWords(),
    });
    if (response.type !== "ready") {
      throw new Error("Unexpected worker response");
    }
    return response.language;
  }

  async check(text: string) {
    const response = await this.request({ type: "check", text });
    if (response.type !== "issues") {
      throw new Error("Unexpected worker response");
    }
    return response.issues;
  }

  async suggest(word: string) {
    const response = await this.request({ type: "suggest", word });
    if (response.type !== "suggestions") {
      throw new Error("Unexpected worker response");
    }
    return response.suggestions;
  }

  async add(word: string) {
    storePersonalWord(word);
    await this.request({ type: "add", word });
  }

  async remove(word: string, language: LanguageCode) {
    removePersonalWord(word);
    await this.load(language);
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.pending.clear();
  }
}

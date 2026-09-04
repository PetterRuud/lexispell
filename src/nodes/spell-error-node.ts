import {
  TextNode,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedTextNode,
} from "lexical";

export class SpellErrorNode extends TextNode {
  static getType(): string {
    return "spell-error";
  }

  static clone(node: SpellErrorNode): SpellErrorNode {
    return new SpellErrorNode(node.__text, node.__key);
  }

  constructor(text: string, key?: NodeKey) {
    super(text, key);
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config);
    dom.dataset.spellError = "";
    dom.dataset.spellWord = this.__text;
    return dom;
  }

  updateDOM(prevNode: this, dom: HTMLElement, config: EditorConfig): boolean {
    const updated = super.updateDOM(prevNode, dom, config);
    dom.dataset.spellWord = this.__text;
    return updated;
  }

  static importJSON(serializedNode: SerializedTextNode): SpellErrorNode {
    return $createSpellErrorNode().updateFromJSON(serializedNode);
  }

  exportJSON(): SerializedTextNode {
    return {
      ...super.exportJSON(),
      type: "spell-error",
    };
  }
}

export function $createSpellErrorNode(text = ""): SpellErrorNode {
  return new SpellErrorNode(text).toggleUnmergeable();
}

export function $isSpellErrorNode(
  node: LexicalNode | null | undefined,
): node is SpellErrorNode {
  return node instanceof SpellErrorNode;
}

// Selection and cursor utilities for the contenteditable editor

export interface SelectionInfo {
  text: string;
  range: Range | null;
  rect: DOMRect | null;
  startContainer: Node | null;
  endContainer: Node | null;
}

// Get the current selection information
export function getSelectionInfo(): SelectionInfo {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return {
      text: "",
      range: null,
      rect: null,
      startContainer: null,
      endContainer: null,
    };
  }

  const range = selection.getRangeAt(0);
  const text = selection.toString();
  const rect = range.getBoundingClientRect();

  return {
    text,
    range,
    rect: rect.width > 0 ? rect : null,
    startContainer: range.startContainer,
    endContainer: range.endContainer,
  };
}

// Check if there's a text selection
export function hasSelection(): boolean {
  const selection = window.getSelection();
  return selection !== null && selection.toString().length > 0;
}

// Get the selected text
export function getSelectedText(): string {
  const selection = window.getSelection();
  return selection ? selection.toString() : "";
}

// Get the current block element (paragraph, heading, etc.) under the cursor
export function getCurrentBlock(editor: HTMLElement): HTMLElement | null {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  let node: Node | null = selection.anchorNode;

  while (node && node !== editor) {
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      (node as HTMLElement).parentElement === editor
    ) {
      return node as HTMLElement;
    }
    node = node.parentNode;
  }

  return null;
}

// Get cursor position relative to the viewport
export function getCursorPosition(): { x: number; y: number } | null {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2,
    y: rect.top,
  };
}

// Save the current selection state
export function saveSelection(): Range | null {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  return selection.getRangeAt(0).cloneRange();
}

// Restore a saved selection
export function restoreSelection(range: Range | null): void {
  if (!range) return;

  const selection = window.getSelection();
  if (!selection) return;

  selection.removeAllRanges();
  selection.addRange(range);
}

// Replace the selected text with new content
export function replaceSelection(newText: string): void {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return;
  }

  const range = selection.getRangeAt(0);
  range.deleteContents();

  const textNode = document.createTextNode(newText);
  range.insertNode(textNode);

  // Move cursor to end of inserted text
  range.setStartAfter(textNode);
  range.setEndAfter(textNode);
  selection.removeAllRanges();
  selection.addRange(range);
}

// Insert content at cursor position
export function insertAtCursor(content: Node): void {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return;
  }

  const range = selection.getRangeAt(0);
  range.deleteContents();
  range.insertNode(content);

  // Move cursor after the inserted content
  range.setStartAfter(content);
  range.setEndAfter(content);
  selection.removeAllRanges();
  selection.addRange(range);
}

// Get the position for showing a context menu
export function getMenuPosition(): { x: number; y: number } | null {
  const selection = window.getSelection();

  if (
    !selection ||
    selection.rangeCount === 0 ||
    selection.toString().length === 0
  ) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2,
    y: rect.top - 10, // Position above the selection
  };
}

// Check if a node is a media element
export function isMediaNode(node: Node): boolean {
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return false;
  }

  const tagName = (node as HTMLElement).tagName.toLowerCase();
  return ["img", "video", "audio", "iframe"].includes(tagName);
}

// Extract text from selection, excluding media
export function getSelectedTextWithoutMedia(): string {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return "";
  }

  const range = selection.getRangeAt(0);
  const fragment = range.cloneContents();

  // Create a temporary container
  const temp = document.createElement("div");
  temp.appendChild(fragment);

  // Remove media elements
  temp
    .querySelectorAll("img, video, audio, iframe")
    .forEach((el) => el.remove());

  return temp.textContent || "";
}

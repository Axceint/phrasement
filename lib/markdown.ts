// Markdown parsing and rendering utilities - no external libraries

interface BlockNode {
  type: "heading" | "paragraph" | "code" | "list" | "blockquote" | "hr";
  content: string;
  level?: number;
  ordered?: boolean;
  items?: string[];
}

// Parse a single line/block to determine its type
function parseBlockType(block: string): BlockNode {
  const trimmed = block.trim();

  // Horizontal rule
  if (/^(-{3,}|_{3,}|\*{3,})$/.test(trimmed)) {
    return { type: "hr", content: "" };
  }

  // Code block (fenced)
  if (trimmed.startsWith("```")) {
    const codeContent = trimmed.slice(3).replace(/```$/, "").trim();
    return { type: "code", content: codeContent };
  }

  // Heading
  const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
  if (headingMatch) {
    return {
      type: "heading",
      level: headingMatch[1].length,
      content: headingMatch[2],
    };
  }

  // Unordered list
  if (/^[-*+]\s/.test(trimmed)) {
    const items = trimmed
      .split(/\n/)
      .map((line) => line.replace(/^[-*+]\s/, "").trim());
    return { type: "list", content: trimmed, items, ordered: false };
  }

  // Ordered list
  if (/^\d+\.\s/.test(trimmed)) {
    const items = trimmed
      .split(/\n/)
      .map((line) => line.replace(/^\d+\.\s/, "").trim());
    return { type: "list", content: trimmed, items, ordered: true };
  }

  // Blockquote
  if (trimmed.startsWith(">")) {
    const quoteContent = trimmed.replace(/^>\s?/, "");
    return { type: "blockquote", content: quoteContent };
  }

  // Default: paragraph
  return { type: "paragraph", content: trimmed };
}

// Convert inline markdown to HTML
function parseInlineMarkdown(text: string): string {
  let html = text;

  // Escape HTML
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Bold: **text** or __text__
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");

  // Italic: *text* or _text_
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/_([^_]+)_/g, "<em>$1</em>");

  // Strikethrough: ~~text~~
  html = html.replace(/~~(.+?)~~/g, "<del>$1</del>");

  // Inline code: `code`
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono">$1</code>'
  );

  // Links: [text](url)
  html = html.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  return html;
}

// Convert a block to HTML
export function blockToHtml(block: string): string {
  if (!block.trim()) {
    return '<p class="min-h-[1.5em]"><br></p>';
  }

  // Handle multi-line code blocks
  if (block.includes("```")) {
    const codeMatch = block.match(/```(\w*)\n?([\s\S]*?)```/);
    if (codeMatch) {
      const code = codeMatch[2]
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      return `<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-2"><code class="font-mono text-sm">${code}</code></pre>`;
    }
  }

  const node = parseBlockType(block);

  switch (node.type) {
    case "hr":
      return '<hr class="my-4 border-gray-300 dark:border-gray-600" />';

    case "code":
      return `<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-2"><code class="font-mono text-sm">${node.content
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")}</code></pre>`;

    case "heading":
      const sizes: Record<number, string> = {
        1: "text-4xl font-bold",
        2: "text-3xl font-bold",
        3: "text-2xl font-semibold",
        4: "text-xl font-semibold",
        5: "text-lg font-medium",
        6: "text-base font-medium",
      };
      const size = sizes[node.level || 1] || sizes[1];
      return `<h${node.level} class="${size} my-2">${parseInlineMarkdown(
        node.content
      )}</h${node.level}>`;

    case "list":
      const listTag = node.ordered ? "ol" : "ul";
      const listClass = node.ordered ? "list-decimal" : "list-disc";
      const itemsHtml = (node.items || [])
        .map((item) => `<li>${parseInlineMarkdown(item)}</li>`)
        .join("");
      return `<${listTag} class="${listClass} pl-6 my-2">${itemsHtml}</${listTag}>`;

    case "blockquote":
      return `<blockquote class="border-l-4 border-gray-300 dark:border-gray-600 pl-4 my-2 italic text-gray-600 dark:text-gray-400">${parseInlineMarkdown(
        node.content
      )}</blockquote>`;

    case "paragraph":
    default:
      return `<p class="my-1">${parseInlineMarkdown(node.content)}</p>`;
  }
}

// Split content into blocks (paragraphs, code blocks, etc.)
export function splitIntoBlocks(content: string): string[] {
  const blocks: string[] = [];
  const lines = content.split("\n");
  let currentBlock = "";
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        currentBlock += line;
        blocks.push(currentBlock);
        currentBlock = "";
        inCodeBlock = false;
      } else {
        if (currentBlock.trim()) {
          blocks.push(currentBlock.trim());
        }
        currentBlock = line + "\n";
        inCodeBlock = true;
      }
    } else if (inCodeBlock) {
      currentBlock += line + "\n";
    } else if (line.trim() === "") {
      if (currentBlock.trim()) {
        blocks.push(currentBlock.trim());
        currentBlock = "";
      }
    } else {
      currentBlock += (currentBlock ? "\n" : "") + line;
    }
  }

  if (currentBlock.trim()) {
    blocks.push(currentBlock.trim());
  }

  return blocks;
}

// Convert full markdown content to HTML
export function markdownToHtml(markdown: string): string {
  const blocks = splitIntoBlocks(markdown);
  return blocks.map((block) => blockToHtml(block)).join("");
}

// Extract plain text from HTML (excluding media elements)
export function extractTextFromHtml(element: HTMLElement): string {
  const clone = element.cloneNode(true) as HTMLElement;

  // Remove all media elements
  clone
    .querySelectorAll("img, video, audio, iframe")
    .forEach((el) => el.remove());

  // Get text content
  return clone.textContent || "";
}

// Convert HTML content back to approximate markdown
export function htmlToMarkdown(html: string): string {
  const div = document.createElement("div");
  div.innerHTML = html;

  let markdown = "";

  function processNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const el = node as HTMLElement;
    const tagName = el.tagName.toLowerCase();

    // Skip media elements
    if (["img", "video", "audio", "iframe"].includes(tagName)) {
      return "";
    }

    const childContent = Array.from(el.childNodes).map(processNode).join("");

    switch (tagName) {
      case "h1":
        return `# ${childContent}\n\n`;
      case "h2":
        return `## ${childContent}\n\n`;
      case "h3":
        return `### ${childContent}\n\n`;
      case "h4":
        return `#### ${childContent}\n\n`;
      case "h5":
        return `##### ${childContent}\n\n`;
      case "h6":
        return `###### ${childContent}\n\n`;
      case "p":
        return `${childContent}\n\n`;
      case "strong":
      case "b":
        return `**${childContent}**`;
      case "em":
      case "i":
        return `*${childContent}*`;
      case "del":
      case "s":
        return `~~${childContent}~~`;
      case "code":
        if (el.parentElement?.tagName.toLowerCase() === "pre") {
          return childContent;
        }
        return `\`${childContent}\``;
      case "pre":
        return `\`\`\`\n${childContent}\n\`\`\`\n\n`;
      case "blockquote":
        return `> ${childContent}\n\n`;
      case "ul":
        return (
          Array.from(el.children)
            .map((li) => `- ${processNode(li).trim()}`)
            .join("\n") + "\n\n"
        );
      case "ol":
        return (
          Array.from(el.children)
            .map((li, i) => `${i + 1}. ${processNode(li).trim()}`)
            .join("\n") + "\n\n"
        );
      case "li":
        return childContent;
      case "a":
        const href = el.getAttribute("href") || "";
        return `[${childContent}](${href})`;
      case "hr":
        return "---\n\n";
      case "br":
        return "\n";
      case "div":
        return childContent + "\n";
      default:
        return childContent;
    }
  }

  markdown = Array.from(div.childNodes).map(processNode).join("");

  // Clean up extra newlines
  return markdown.replace(/\n{3,}/g, "\n\n").trim();
}

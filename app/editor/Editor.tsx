"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  blockToHtml,
  splitIntoBlocks,
  extractTextFromHtml,
  markdownToHtml,
} from "@/lib/markdown";
import {
  getMenuPosition,
  hasSelection,
  getSelectedTextWithoutMedia,
  saveSelection,
  restoreSelection,
} from "@/lib/selection";
import { ChainStep, TransformCategory, createChainStep } from "@/lib/chain";
import ContextMenu from "./ContextMenu";
import ChainSidebar from "./ChainSidebar";
import UploadButton from "@/components/UploadButton";
import Toolbar from "@/components/Toolbar";

export default function Editor() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [chainSteps, setChainSteps] = useState<ChainStep[]>([]);
  const [menuPosition, setMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionProgress, setExecutionProgress] = useState(0);
  const [savedSelection, setSavedSelection] = useState<Range | null>(null);
  const [selectedText, setSelectedText] = useState<string>("");
  const [content, setContent] = useState<string>(
    "# Welcome to Phrasement\n\nThis is a creative text workspace. Start typing or paste your content here.\n\n## Features\n\n- **Highlight text** to see transformation options\n- Add transformations to your chain\n- Execute the chain to apply AI-powered rewrites\n\nTry it out!"
  );

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current && content) {
      const html = markdownToHtml(content);
      editorRef.current.innerHTML = html;
    }
  }, []);

  // Handle mouse up to show context menu
  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    // Small delay to ensure selection is complete
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() || "";

      if (text.length > 0) {
        const position = getMenuPosition();
        if (position) {
          setMenuPosition(position);
          setSavedSelection(saveSelection());
          setSelectedText(getSelectedTextWithoutMedia());
        }
      } else {
        setMenuPosition(null);
      }
    }, 10);
  }, []);

  // Handle context menu (right-click) - prevent browser default
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    const selection = window.getSelection();
    const text = selection?.toString().trim() || "";

    if (text.length > 0) {
      e.preventDefault();
      const position = getMenuPosition();
      if (position) {
        setMenuPosition(position);
        setSavedSelection(saveSelection());
        setSelectedText(getSelectedTextWithoutMedia());
      }
    }
  }, []);

  // Close context menu
  const handleCloseMenu = useCallback(() => {
    setMenuPosition(null);
  }, []);

  // Handle action selection from context menu
  const handleActionSelect = useCallback(
    (
      category: TransformCategory,
      action: string,
      customInstruction?: string
    ) => {
      const step = createChainStep(category, action, customInstruction);
      setChainSteps((prev) => [...prev, step]);
    },
    []
  );

  // Handle input changes - re-render only the affected block
  const handleInput = useCallback(() => {
    // Preserve cursor position for block-level rendering
    // In a production app, we'd track which block changed and only re-render that
  }, []);

  // Handle blur - convert content to markdown blocks
  const handleBlur = useCallback(() => {
    if (!editorRef.current) return;

    // Extract text content and update internal state
    const text = extractTextFromHtml(editorRef.current);
    setContent(text);
  }, []);

  // Handle paste - preserve text, strip external formatting
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();

    const text = e.clipboardData.getData("text/plain");

    // Insert plain text at cursor
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();

    // Split into blocks and render
    const blocks = splitIntoBlocks(text);
    const fragment = document.createDocumentFragment();

    blocks.forEach((block) => {
      const div = document.createElement("div");
      div.innerHTML = blockToHtml(block);
      fragment.appendChild(div.firstChild || document.createTextNode(block));
    });

    range.insertNode(fragment);

    // Move cursor to end
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }, []);

  // Handle key commands
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Close menu on any key press
      if (menuPosition) {
        setMenuPosition(null);
      }

      // Handle Enter - create new block
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();

        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);

        // Insert a new paragraph
        const p = document.createElement("p");
        p.className = "my-1";
        p.innerHTML = "<br>";

        range.deleteContents();
        range.insertNode(p);

        // Move cursor into the new paragraph
        range.setStart(p, 0);
        range.setEnd(p, 0);
        selection.removeAllRanges();
        selection.addRange(range);
      }

      // Handle Tab - indent
      if (e.key === "Tab") {
        e.preventDefault();
        document.execCommand("insertText", false, "    ");
      }
    },
    [menuPosition]
  );

  // Insert media (image or video)
  const handleMediaInsert = useCallback((file: File) => {
    if (!editorRef.current) return;

    const isVideo = file.type.startsWith("video/");
    const url = URL.createObjectURL(file);

    const element = isVideo
      ? document.createElement("video")
      : document.createElement("img");

    if (isVideo) {
      const video = element as HTMLVideoElement;
      video.src = url;
      video.controls = true;
      video.className =
        "max-w-full h-auto rounded-lg my-2 border border-gray-200 dark:border-gray-700";
    } else {
      const img = element as HTMLImageElement;
      img.src = url;
      img.alt = file.name;
      img.className =
        "max-w-full h-auto rounded-lg my-2 border border-gray-200 dark:border-gray-700";
    }

    // Make it contenteditable=false so it can't be edited
    element.setAttribute("contenteditable", "false");
    element.setAttribute("data-media", "true");

    // Insert at cursor or at end
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();

      // Wrap in a div for block-level behavior
      const wrapper = document.createElement("div");
      wrapper.className = "my-2";
      wrapper.appendChild(element);

      range.insertNode(wrapper);
      range.setStartAfter(wrapper);
      range.setEndAfter(wrapper);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editorRef.current.appendChild(element);
    }
  }, []);

  // Execute the transformation chain
  const executeChain = useCallback(async () => {
    if (!editorRef.current || chainSteps.length === 0) return;

    setIsExecuting(true);
    setExecutionProgress(0);

    try {
      // Use selected text if available, otherwise use all text
      let currentText =
        selectedText.trim() || extractTextFromHtml(editorRef.current);
      const isPartialSelection = selectedText.trim().length > 0;

      // Execute each step sequentially
      for (let i = 0; i < chainSteps.length; i++) {
        const step = chainSteps[i];
        setExecutionProgress(i);

        const response = await fetch("/api/transform", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: currentText,
            instruction: step.instruction,
          }),
        });

        if (!response.ok) {
          throw new Error(`Step ${i + 1} failed: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.error) {
          throw new Error(data.error);
        }

        currentText = data.transformedText;
      }

      setExecutionProgress(chainSteps.length);

      // Update editor with transformed text
      if (isPartialSelection && savedSelection) {
        // Replace only the selected portion
        try {
          restoreSelection(savedSelection);
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();

            // Insert transformed text
            const textNode = document.createTextNode(currentText);
            range.insertNode(textNode);

            // Move cursor to end of inserted text
            range.setStartAfter(textNode);
            range.setEndAfter(textNode);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        } catch (err) {
          console.error("Failed to restore selection:", err);
          // Fallback: replace all content
          const newHtml = markdownToHtml(currentText);
          editorRef.current.innerHTML = newHtml;
        }
      } else {
        // Replace all content - preserve media elements
        const mediaElements: HTMLElement[] = [];
        editorRef.current
          .querySelectorAll('[data-media="true"]')
          .forEach((el) => {
            mediaElements.push(el.cloneNode(true) as HTMLElement);
          });

        // Render the new content
        const newHtml = markdownToHtml(currentText);
        editorRef.current.innerHTML = newHtml;

        // Re-insert media elements at the end
        mediaElements.forEach((el) => {
          const wrapper = document.createElement("div");
          wrapper.className = "my-2";
          wrapper.appendChild(el);
          editorRef.current?.appendChild(wrapper);
        });
      }

      // Update internal content state
      setContent(extractTextFromHtml(editorRef.current));

      // Clear selected text
      setSelectedText("");

      // Clear the chain after successful execution
      setChainSteps([]);
    } catch (error) {
      console.error("Chain execution error:", error);
      alert(
        `Error: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    } finally {
      setIsExecuting(false);
      setExecutionProgress(0);
    }
  }, [chainSteps]);

  return (
    <div className="flex h-screen bg-white dark:bg-gray-950">
      {/* Main editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <Toolbar onUpload={handleMediaInsert} />

        {/* Editor container */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onMouseUp={handleMouseUp}
              onContextMenu={handleContextMenu}
              onInput={handleInput}
              onBlur={handleBlur}
              onPaste={handlePaste}
              onKeyDown={handleKeyDown}
              className="min-h-[calc(100vh-200px)] outline-none prose prose-lg dark:prose-invert max-w-none text-gray-900 dark:text-gray-100 leading-relaxed select-text"
              style={{
                caretColor: "auto",
                wordBreak: "break-word",
                userSelect: "text",
                WebkitUserSelect: "text",
              }}
            />
          </div>
        </div>
      </div>

      {/* Chain sidebar */}
      <ChainSidebar
        steps={chainSteps}
        onStepsChange={setChainSteps}
        onExecute={executeChain}
        isExecuting={isExecuting}
        executionProgress={executionProgress}
      />

      {/* Context menu */}
      {menuPosition && (
        <ContextMenu
          position={menuPosition}
          onClose={handleCloseMenu}
          onActionSelect={handleActionSelect}
        />
      )}
    </div>
  );
}

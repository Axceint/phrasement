"use client";

import { ChainStep, CATEGORIES, TransformCategory, ACTIONS } from "@/lib/chain";
import { cn } from "@/lib/utils";

interface ContextMenuProps {
  position: { x: number; y: number };
  onClose: () => void;
  onActionSelect: (
    category: TransformCategory,
    action: string,
    customInstruction?: string
  ) => void;
}

export default function ContextMenu({
  position,
  onClose,
  onActionSelect,
}: ContextMenuProps) {
  const [activeCategory, setActiveCategory] =
    useState<TransformCategory | null>(null);
  const [customConstraint, setCustomConstraint] = useState("");
  const [showConstraintInput, setShowConstraintInput] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  // Calculate menu position to stay within viewport
  const menuStyle = {
    left: Math.min(position.x, window.innerWidth - 320),
    top: Math.max(10, position.y - 10),
  };

  const handleCategoryClick = (category: TransformCategory) => {
    if (activeCategory === category) {
      setActiveCategory(null);
    } else {
      setActiveCategory(category);
      setShowConstraintInput(false);
    }
  };

  const handleActionClick = (action: string) => {
    if (!activeCategory) return;

    if (activeCategory === "constraint" && action === "Apply Constraint") {
      setShowConstraintInput(true);
      return;
    }

    onActionSelect(activeCategory, action);
    onClose();
  };

  const handleConstraintSubmit = () => {
    if (customConstraint.trim()) {
      onActionSelect("constraint", "Apply Constraint", customConstraint.trim());
      onClose();
    }
  };

  const categories = Object.entries(CATEGORIES) as [
    TransformCategory,
    { label: string; color: string }
  ][];

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-white dark:bg-gray-900 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 min-w-[280px] max-w-[320px] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      style={menuStyle}
    >
      {/* Header */}
      <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Add Transformation
        </h3>
      </div>

      {/* Categories */}
      <div className="p-2">
        {categories.map(([key, { label, color }]) => (
          <div key={key}>
            <button
              onClick={() => handleCategoryClick(key)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2",
                activeCategory === key
                  ? "bg-gray-100 dark:bg-gray-800"
                  : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
              )}
            >
              <span className={cn("w-2 h-2 rounded-full", color)} />
              <span className="text-gray-700 dark:text-gray-300">{label}</span>
              <svg
                className={cn(
                  "w-4 h-4 ml-auto transition-transform",
                  activeCategory === key ? "rotate-180" : ""
                )}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Actions dropdown */}
            {activeCategory === key && (
              <div className="ml-4 mt-1 mb-2 space-y-1 animate-in slide-in-from-top-2 duration-150">
                {ACTIONS[key].map(({ action }) => (
                  <button
                    key={action}
                    onClick={() => handleActionClick(action)}
                    className="w-full text-left px-3 py-1.5 rounded-md text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
                  >
                    {action}
                  </button>
                ))}

                {/* Custom constraint input */}
                {showConstraintInput && key === "constraint" && (
                  <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-md">
                    <input
                      type="text"
                      value={customConstraint}
                      onChange={(e) => setCustomConstraint(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleConstraintSubmit();
                        }
                      }}
                      placeholder="Type your constraint..."
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                    <button
                      onClick={handleConstraintSubmit}
                      disabled={!customConstraint.trim()}
                      className="mt-2 w-full px-3 py-1.5 text-sm font-medium text-white bg-orange-500 rounded hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Add to Chain
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";

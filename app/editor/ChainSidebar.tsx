"use client";

import { useState } from "react";
import { ChainStep, reorderChainSteps, deleteChainStep } from "@/lib/chain";
import ChainItem from "./ChainItem";
import { cn } from "@/lib/utils";

interface ChainSidebarProps {
  steps: ChainStep[];
  onStepsChange: (steps: ChainStep[]) => void;
  onExecute: () => void;
  isExecuting: boolean;
  executionProgress: number;
}

export default function ChainSidebar({
  steps,
  onStepsChange,
  onExecute,
  isExecuting,
  executionProgress,
}: ChainSidebarProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));

    // Create a drag image
    const dragImage = e.currentTarget.cloneNode(true) as HTMLElement;
    dragImage.style.position = "absolute";
    dragImage.style.top = "-1000px";
    dragImage.style.opacity = "0.8";
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    setTimeout(() => document.body.removeChild(dragImage), 0);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";

    if (draggedIndex !== null && index !== draggedIndex) {
      setDropTargetIndex(index);
    }
  };

  const handleDragEnd = () => {
    if (
      draggedIndex !== null &&
      dropTargetIndex !== null &&
      draggedIndex !== dropTargetIndex
    ) {
      const newSteps = reorderChainSteps(steps, draggedIndex, dropTargetIndex);
      onStepsChange(newSteps);
    }
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  const handleDelete = (id: string) => {
    const newSteps = deleteChainStep(steps, id);
    onStepsChange(newSteps);
  };

  const handleClearAll = () => {
    onStepsChange([]);
  };

  return (
    <div className="w-80 h-full bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Transformation Chain
          </h2>
          {steps.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-gray-500 hover:text-red-500 transition-colors"
              disabled={isExecuting}
            >
              Clear All
            </button>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {steps.length === 0
            ? "Select text and add transformations"
            : `${steps.length} step${steps.length > 1 ? "s" : ""} in chain`}
        </p>
      </div>

      {/* Chain steps list */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-3"
        onDragOver={(e) => e.preventDefault()}
      >
        {steps.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              No transformations yet
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[200px]">
              Highlight text in the editor and select an action to add it to the
              chain
            </p>
          </div>
        ) : (
          steps.map((step, index) => (
            <ChainItem
              key={step.id}
              step={step}
              index={index}
              onDelete={handleDelete}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              isDragging={draggedIndex === index}
              isDropTarget={dropTargetIndex === index}
            />
          ))
        )}
      </div>

      {/* Execute button */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {isExecuting && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>Executing...</span>
              <span>
                {executionProgress}/{steps.length}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{
                  width: `${(executionProgress / steps.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
        <button
          onClick={onExecute}
          disabled={steps.length === 0 || isExecuting}
          className={cn(
            "w-full py-2.5 px-4 rounded-lg font-medium text-sm transition-all",
            steps.length > 0 && !isExecuting
              ? "bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg"
              : "bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
          )}
        >
          {isExecuting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Processing...
            </span>
          ) : (
            <>Execute Chain</>
          )}
        </button>
      </div>
    </div>
  );
}

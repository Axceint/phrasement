"use client";

import { ChainStep, CATEGORIES } from "@/lib/chain";
import { cn } from "@/lib/utils";

interface ChainItemProps {
  step: ChainStep;
  index: number;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isDropTarget: boolean;
}

export default function ChainItem({
  step,
  index,
  onDelete,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
  isDropTarget,
}: ChainItemProps) {
  const categoryInfo = CATEGORIES[step.category];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={cn(
        "relative group p-3 bg-white dark:bg-gray-800 rounded-lg border transition-all duration-200 cursor-grab active:cursor-grabbing",
        isDragging
          ? "opacity-50 scale-95 border-dashed border-gray-400 dark:border-gray-500"
          : "border-gray-200 dark:border-gray-700 hover:shadow-md",
        isDropTarget &&
          !isDragging &&
          "border-blue-400 dark:border-blue-500 shadow-md"
      )}
    >
      {/* Drop indicator line */}
      {isDropTarget && !isDragging && (
        <div className="absolute -top-1 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
      )}

      <div className="flex items-start gap-3">
        {/* Drag handle */}
        <div className="flex flex-col gap-0.5 pt-1 text-gray-400 dark:text-gray-500">
          <div className="w-1 h-1 rounded-full bg-current" />
          <div className="w-1 h-1 rounded-full bg-current" />
          <div className="w-1 h-1 rounded-full bg-current" />
          <div className="w-1 h-1 rounded-full bg-current" />
          <div className="w-1 h-1 rounded-full bg-current" />
          <div className="w-1 h-1 rounded-full bg-current" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Category badge */}
          <div className="flex items-center gap-2 mb-1">
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-white",
                categoryInfo.color
              )}
            >
              {categoryInfo.label.split(" ")[0]}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              #{index + 1}
            </span>
          </div>

          {/* Action name */}
          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {step.action}
          </h4>

          {/* Instruction preview */}
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
            {step.instruction}
          </p>
        </div>

        {/* Delete button */}
        <button
          onClick={() => onDelete(step.id)}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
          title="Remove step"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

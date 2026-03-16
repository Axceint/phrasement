"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  onUpload: (file: File) => void;
}

export default function Toolbar({ onUpload }: ToolbarProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleVideoClick = () => {
    videoInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
      e.target.value = "";
    }
  };

  const buttonClass = cn(
    "p-2 rounded-lg transition-colors",
    "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
    "dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800"
  );

  return (
    <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-4xl mx-auto px-8 py-3 flex items-center gap-1">
        {/* Logo/Title */}
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mr-auto">
          Phrasement
        </h1>

        {/* Format buttons */}
        <button
          onClick={() => document.execCommand("bold")}
          className={buttonClass}
          title="Bold (Ctrl+B)"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6 4a1 1 0 011-1h4a3 3 0 013 3 3 3 0 01-1 2.236A3.5 3.5 0 0114.5 12 3.5 3.5 0 0111 15.5H7a1 1 0 01-1-1V4zm2 5V5h2a1 1 0 110 2H8v2zm0 2v2.5h3a1.5 1.5 0 000-3H8z" />
          </svg>
        </button>

        <button
          onClick={() => document.execCommand("italic")}
          className={buttonClass}
          title="Italic (Ctrl+I)"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M8 3a1 1 0 011-1h4a1 1 0 110 2h-1.465l-2.4 12H11a1 1 0 110 2H7a1 1 0 110-2h1.465l2.4-12H9a1 1 0 01-1-1z" />
          </svg>
        </button>

        <button
          onClick={() => document.execCommand("strikethrough")}
          className={buttonClass}
          title="Strikethrough"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
            <path d="M10 3a1 1 0 011 1v4h-2V4a1 1 0 011-1zm0 8a1 1 0 011 1v4a1 1 0 11-2 0v-4a1 1 0 011-1z" />
          </svg>
        </button>

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

        {/* Image upload */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          onClick={handleImageClick}
          className={buttonClass}
          title="Insert Image"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </button>

        {/* Video upload */}
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          onClick={handleVideoClick}
          className={buttonClass}
          title="Insert Video"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </button>

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

        {/* Help tooltip */}
        <div className="text-xs text-gray-500 dark:text-gray-400 ml-2">
          Highlight text for AI options
        </div>
      </div>
    </div>
  );
}

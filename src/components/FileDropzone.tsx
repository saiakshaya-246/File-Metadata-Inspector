/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, FileText, File, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export default function FileDropzone({ onFileSelect, isLoading }: FileDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        id="dropzone-container"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300
          ${
            isDragActive
              ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10 scale-[1.01]'
              : 'border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 hover:bg-zinc-100/50'
          }
          ${isLoading ? 'pointer-events-none opacity-50' : ''}
        `}
      >
        <input
          id="file-upload-input"
          ref={fileInputRef}
          type="file"
          onChange={handleFileInput}
          accept="image/*,application/pdf,text/*,.json,.js,.ts,.tsx,.jsx,.csv,.md,.xml,.yaml,.yml,.css,.html"
          className="hidden"
        />

        {/* Glow Effects */}
        <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-indigo-400/10 blur-2xl pointer-events-none" />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="relative">
            <motion.div
              animate={isDragActive ? { y: -6 } : { y: 0 }}
              transition={{ repeat: Infinity, repeatType: 'reverse', duration: 1.5 }}
              className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-colors duration-300
                ${isDragActive ? 'bg-emerald-100 text-emerald-600' : 'bg-zinc-100 text-zinc-600'}
              `}
            >
              <Upload className="h-8 w-8" id="upload-icon" />
            </motion.div>
            <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-lg font-medium text-zinc-800">
              {isDragActive ? 'Drop your file here' : 'Drag & drop your file here'}
            </p>
            <p className="text-sm text-zinc-500">
              or <span className="font-semibold text-indigo-600 hover:text-indigo-700">browse folders</span> to upload
            </p>
          </div>

          <div className="pt-2">
            <div className="inline-flex items-center space-x-4 text-xs text-zinc-400 bg-zinc-100/70 py-1.5 px-4 rounded-full border border-zinc-200">
              <span className="flex items-center space-x-1">
                <ImageIcon className="h-3.5 w-3.5 text-zinc-500" />
                <span>Images (with EXIF)</span>
              </span>
              <span className="h-3 w-[1px] bg-zinc-300" />
              <span className="flex items-center space-x-1">
                <FileText className="h-3.5 w-3.5 text-zinc-500" />
                <span>PDF Documents</span>
              </span>
              <span className="h-3 w-[1px] bg-zinc-300" />
              <span className="flex items-center space-x-1">
                <File className="h-3.5 w-3.5 text-zinc-500" />
                <span>Text / Code</span>
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

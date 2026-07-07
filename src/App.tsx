/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileSearch,
  Sparkles,
  HardDrive,
  Cpu,
  ShieldAlert,
  FolderOpen,
  HelpCircle,
  FileText,
  ImageIcon,
  FileCode,
  Github,
  Layers
} from 'lucide-react';
import { FileMetadataResult } from './types';
import { extractMetadata } from './utils/metadataExtractor';
import { SAMPLE_FILES } from './data/samples';
import FileDropzone from './components/FileDropzone';
import MetadataViewer from './components/MetadataViewer';

export default function App() {
  const [activeMetadata, setActiveMetadata] = useState<FileMetadataResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Clean up Object URLs when metadata changes to prevent memory leaks
  useEffect(() => {
    return () => {
      if (activeMetadata?.previewUrl && !activeMetadata.id.startsWith('sample')) {
        URL.revokeObjectURL(activeMetadata.previewUrl);
      }
    };
  }, [activeMetadata]);

  // Handle uploaded files
  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setLoadingStep('Reading file stream binary data...');

    try {
      // Small simulated delay for highly satisfying premium loading telemetry
      await new Promise((resolve) => setTimeout(resolve, 350));
      
      if (file.type.startsWith('image/')) {
        setLoadingStep('Scanning image EXIF tags & GPS signatures...');
      } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setLoadingStep('Parsing PDF cross-reference table & document info...');
      } else {
        setLoadingStep('Analyzing text character stats & line formats...');
      }
      
      await new Promise((resolve) => setTimeout(resolve, 400));
      setLoadingStep('Synthesizing structured diagnostic metadata...');
      await new Promise((resolve) => setTimeout(resolve, 250));

      const result = await extractMetadata(file);
      setActiveMetadata(result);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'An unexpected parsing error occurred while inspecting this file.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  // Load an interactive simulation sample
  const handleLoadSample = (sample: FileMetadataResult) => {
    setError(null);
    setActiveMetadata(sample);
  };

  const handleClear = () => {
    setActiveMetadata(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-950" id="app-root">
      {/* Upper Navigation Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={handleClear}>
            <div className="h-9 w-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <FileSearch className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-950 tracking-tight">File Metadata Extractor</h1>
              <p className="text-[10px] text-zinc-400 font-medium font-sans">100% Secure Client-Side Sandbox</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="hidden sm:inline-flex items-center space-x-1.5 text-xs text-zinc-500 bg-zinc-100 py-1 px-3 rounded-full border border-zinc-200/50">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Browser Sandbox Secured</span>
            </span>
            <a
              href="https://github.com/m-akshaya/file-metadata-extractor"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
              title="View GitHub Repository"
            >
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Canvas Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {isLoading ? (
            /* Loading State */
            <motion.div
              key="loading-canvas"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col items-center justify-center space-y-6 py-20 text-center"
            >
              <div className="relative">
                {/* Rotating scanner ring */}
                <div className="h-16 w-16 rounded-full border-4 border-zinc-100 border-t-indigo-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Cpu className="h-6 w-6 text-indigo-500 animate-pulse" />
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-zinc-800 tracking-wide uppercase">Inspecting File Headers</p>
                <p className="text-xs text-zinc-500 font-mono italic animate-pulse">{loadingStep}</p>
              </div>
            </motion.div>
          ) : error ? (
            /* Error State */
            <motion.div
              key="error-canvas"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="max-w-md mx-auto rounded-2xl border border-red-200 bg-red-50 p-6 shadow-xs text-center space-y-4"
            >
              <ShieldAlert className="h-12 w-12 text-red-500 mx-auto" />
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-red-950">Extraction Failure</h3>
                <p className="text-sm text-red-800/90 leading-relaxed">{error}</p>
              </div>
              <button
                onClick={handleClear}
                className="w-full bg-white hover:bg-zinc-50 text-zinc-800 font-semibold py-2 px-4 rounded-xl border border-zinc-200 transition-all text-xs"
              >
                Clear and Reset
              </button>
            </motion.div>
          ) : activeMetadata ? (
            /* Active Metadata Viewer View */
            <motion.div
              key="metadata-viewer-canvas"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <MetadataViewer metadata={activeMetadata} onClear={handleClear} />
            </motion.div>
          ) : (
            /* Upload / Landing Page State */
            <motion.div
              key="landing-canvas"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="space-y-10"
            >
              {/* Title Hero Banner */}
              <div className="text-center space-y-3.5 max-w-2xl mx-auto">
                <div className="inline-flex items-center space-x-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 py-1 px-3 rounded-full text-xs font-semibold shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Interactive Metadata Utility</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight leading-none">
                  Inspect & Decrypt <br className="hidden sm:inline" />
                  <span className="text-indigo-600">File Metadata</span> Client-Side
                </h2>
                <p className="text-sm text-zinc-500 leading-relaxed max-w-lg mx-auto">
                  Analyze photo EXIF tags, GPS coordinate systems, and PDF catalog trees with local-only browser APIs. Zero cloud transfer, completely secure.
                </p>
              </div>

              {/* Upload Dropzone */}
              <FileDropzone onFileSelect={handleFileSelect} isLoading={isLoading} />

              {/* Play with Sample Files Section */}
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5">
                  <span className="text-xs font-bold text-zinc-600 tracking-wider uppercase flex items-center space-x-2">
                    <FolderOpen className="h-4 w-4 text-zinc-400" />
                    <span>OR LOAD PRE-EXTRACTED EXPERIMENTAL SAMPLES</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">No uploads needed</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE_FILES.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => handleLoadSample(sample)}
                      className="flex flex-col items-start text-left p-4 rounded-xl border border-zinc-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/10 transition-all cursor-pointer group shadow-xs focus:outline-none"
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className="p-1.5 rounded-lg bg-zinc-50 text-zinc-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                          {sample.image ? (
                            <ImageIcon className="h-4 w-4" />
                          ) : sample.pdf ? (
                            <FileText className="h-4 w-4" />
                          ) : (
                            <FileCode className="h-4 w-4" />
                          )}
                        </div>
                        <span className="text-[9px] font-mono font-semibold text-zinc-400 group-hover:text-indigo-600">
                          {sample.general.extension.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-800 line-clamp-1 w-full group-hover:text-indigo-900 transition-colors">
                        {sample.general.name}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">
                        {sample.image
                          ? 'Fujifilm EXIF + GPS'
                          : sample.pdf
                            ? 'Transformer PDF Book'
                            : 'JSON Config Stats'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Secure Info Feature Columns */}
              <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-zinc-200">
                <div className="space-y-2 text-left">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                      <HelpCircle className="h-4 w-4" />
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 uppercase">100% Client-Side</h4>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    All file reading, parsing, binary slicing, and color extractions happen inside your local browser tab. No file or metadata is ever transmitted to any server.
                  </p>
                </div>

                <div className="space-y-2 text-left">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                      <Layers className="h-4 w-4" />
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 uppercase">EXIF Hardware Decode</h4>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Inspects raw exchangeable image file format (EXIF) structures using EXIF.js to decode lens systems, software builds, exposure attributes, and GPS tags.
                  </p>
                </div>

                <div className="space-y-2 text-left">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                      <HardDrive className="h-4 w-4" />
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 uppercase">PDF Struct Explorer</h4>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Slices document array byte streams via `pdf-lib` to query page counts, encrypted statuses, author fields, keywords, creation stamps, and producer metrics.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Humble page footer */}
      <footer className="border-t border-zinc-200 bg-white py-6 mt-12 text-center text-xs text-zinc-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 File Metadata Extractor. Powered by browser File API, EXIF.js, and PDF-Lib.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Offline Ready</span>
            </span>
            <span>•</span>
            <a href="https://github.com/m-akshaya/file-metadata-extractor" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-600 transition-colors">
              GitHub Repo
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

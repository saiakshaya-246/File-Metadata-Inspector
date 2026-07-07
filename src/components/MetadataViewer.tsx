/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Copy,
  Check,
  Download,
  Trash2,
  Camera,
  MapPin,
  Calendar,
  Grid,
  Info,
  ExternalLink,
  BookOpen,
  Shield,
  FileCode,
  Palette
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FileMetadataResult } from '../types';
import { formatBytes } from '../utils/metadataExtractor';

interface MetadataViewerProps {
  metadata: FileMetadataResult;
  onClear: () => void;
}

type TabType = 'general' | 'extracted' | 'raw';

export default function MetadataViewer({ metadata, onClear }: MetadataViewerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('extracted');
  const [copied, setCopied] = useState(false);
  const [imageColors, setImageColors] = useState<string[]>([]);
  const imageRef = useRef<HTMLImageElement>(null);

  // Auto-switch tabs based on content availability
  useEffect(() => {
    if (!metadata.image && !metadata.pdf && !metadata.text) {
      setActiveTab('general');
    } else {
      setActiveTab('extracted');
    }
  }, [metadata]);

  // Extract color palette from image if available
  useEffect(() => {
    if (metadata.previewUrl && metadata.image) {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 10;
          canvas.height = 10;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 10, 10);
            const imgData = ctx.getImageData(0, 0, 10, 10).data;
            const colors: string[] = [];
            // Sample some distinct coordinates
            const coordinates = [
              { x: 2, y: 2 },
              { x: 7, y: 2 },
              { x: 5, y: 5 },
              { x: 2, y: 7 },
              { x: 7, y: 7 }
            ];
            for (const pt of coordinates) {
              const idx = (pt.y * 10 + pt.x) * 4;
              const r = imgData[idx];
              const g = imgData[idx + 1];
              const b = imgData[idx + 2];
              // Convert to hex
              const toHex = (c: number) => {
                const hex = c.toString(16);
                return hex.length === 1 ? '0' + hex : hex;
              };
              const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
              colors.push(hex);
            }
            // Filter unique-ish colors
            setImageColors([...new Set(colors)].slice(0, 5));
          }
        } catch (e) {
          console.error('Failed to extract color palette:', e);
        }
      };
      img.src = metadata.previewUrl;
    } else {
      setImageColors([]);
    }
  }, [metadata]);

  // Handle Copy to Clipboard
  const handleCopy = () => {
    // Exclude fileObject for JSON serialization
    const serializeData = { ...metadata };
    delete serializeData.fileObject;
    delete serializeData.previewUrl;

    navigator.clipboard.writeText(JSON.stringify(serializeData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle Download JSON
  const handleDownload = () => {
    const serializeData = { ...metadata };
    delete serializeData.fileObject;
    delete serializeData.previewUrl;

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(serializeData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${metadata.general.name}_metadata.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const isImage = !!metadata.image;
  const isPdf = !!metadata.pdf;
  const isText = !!metadata.text;

  // Render raw JSON text beautifully
  const getRawJsonText = () => {
    const serializeData = { ...metadata };
    delete serializeData.fileObject;
    delete serializeData.previewUrl;
    return JSON.stringify(serializeData, null, 2);
  };

  return (
    <div className="w-full space-y-6" id="metadata-viewer-root">
      {/* Upper Navigation & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        {/* Left: Active File Info */}
        <div className="flex items-center space-x-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 border border-zinc-200 shadow-xs">
            {isImage ? (
              <ImageIcon className="h-6 w-6 text-indigo-500" />
            ) : isPdf ? (
              <FileText className="h-6 w-6 text-emerald-500" />
            ) : isText ? (
              <FileCode className="h-6 w-6 text-amber-500" />
            ) : (
              <FileText className="h-6 w-6 text-zinc-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 truncate max-w-sm sm:max-w-md md:max-w-lg" title={metadata.general.name}>
              {metadata.general.name}
            </h2>
            <div className="flex items-center space-x-2 text-xs text-zinc-500">
              <span className="font-mono bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200">
                {metadata.general.extension.toUpperCase() || 'FILE'}
              </span>
              <span>•</span>
              <span>{formatBytes(metadata.general.size)}</span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-xs hover:bg-zinc-50 focus:outline-none transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4 text-zinc-500" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center space-x-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-xs hover:bg-zinc-50 focus:outline-none transition-colors"
          >
            <Download className="h-4 w-4 text-zinc-500" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={onClear}
            className="flex items-center space-x-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100 focus:outline-none transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Upload New</span>
          </button>
        </div>
      </div>

      {/* Primary Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Frame: File Preview (5 columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 shadow-sm p-4 flex flex-col items-center justify-center min-h-[300px] lg:min-h-[420px] relative group">
            {/* Checkerboard Pattern for transparent images */}
            <div className="absolute inset-0 bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[size:16px_16px] bg-[position:0_0,0_8px,8px_-8px,8px_0] opacity-[0.03]" />

            {isImage && metadata.previewUrl ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center">
                <img
                  ref={imageRef}
                  src={metadata.previewUrl}
                  alt={metadata.general.name}
                  className="max-h-[380px] object-contain rounded-lg shadow-sm z-10 select-none pointer-events-none"
                  referrerPolicy="no-referrer"
                />
                {metadata.image && (
                  <div className="absolute bottom-1 right-1 z-20 bg-zinc-900/80 backdrop-blur-xs text-[10px] font-mono text-white px-2 py-0.5 rounded">
                    {metadata.image.width} × {metadata.image.height} px
                  </div>
                )}
              </div>
            ) : isPdf ? (
              <div className="flex flex-col items-center space-y-4 text-zinc-400 z-10 py-10">
                <div className="h-20 w-16 bg-red-50 border border-red-200 rounded-lg shadow-sm flex items-center justify-center relative">
                  <span className="font-bold text-xs text-red-600 font-sans">PDF</span>
                  <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 border border-white" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-zinc-700">Portable Document Format</p>
                  <p className="text-xs text-zinc-400 font-mono">
                    {metadata.pdf?.pageCount ?? 0} Pages • Version {metadata.pdf?.pdfVersion ?? '1.4'}
                  </p>
                </div>
              </div>
            ) : isText ? (
              <div className="w-full flex flex-col h-[380px] relative z-10">
                <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100/50 px-3 py-1.5 rounded-t-lg">
                  <span className="text-[10px] font-mono text-zinc-500">TEXT CONTENTS PREVIEW</span>
                  <span className="text-[10px] font-mono text-zinc-400">{metadata.text?.lineCount} Lines</span>
                </div>
                <div className="flex-1 overflow-auto bg-zinc-900 p-4 rounded-b-lg font-mono text-xs text-zinc-300 leading-relaxed text-left selection:bg-zinc-700">
                  <pre className="whitespace-pre">{metadata.text?.contentPreview}</pre>
                  {metadata.text && metadata.text.charCount > 2000 && (
                    <div className="text-center text-[10px] text-zinc-500 italic mt-3 border-t border-zinc-800 pt-2">
                      --- Preview truncated (First 2000 of {metadata.text.charCount} characters shown) ---
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4 text-zinc-400 z-10">
                <FileText className="h-16 w-16 stroke-1 text-zinc-300" />
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-zinc-700">Generic Document</p>
                  <p className="text-xs text-zinc-400 font-mono">Size: {formatBytes(metadata.general.size)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Color Palette Display for Images */}
          {isImage && imageColors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-600 mb-2.5">
                <Palette className="h-4 w-4 text-zinc-500" />
                <span>EXTRACTED COLOR PALETTE</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {imageColors.map((color, i) => (
                  <div key={i} className="group relative cursor-pointer" onClick={() => {
                    navigator.clipboard.writeText(color);
                    alert(`Copied ${color} to clipboard`);
                  }}>
                    <div
                      className="h-10 rounded-lg shadow-inner border border-black/5"
                      style={{ backgroundColor: color }}
                    />
                    <div className="text-[9px] font-mono text-zinc-500 text-center mt-1 select-all truncate">
                      {color}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Frame: Tabs & Stats (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tab Selector */}
          <div className="flex rounded-lg bg-zinc-100 p-1 border border-zinc-200">
            {isImage || isPdf || isText ? (
              <button
                onClick={() => setActiveTab('extracted')}
                className={`flex-1 flex items-center justify-center space-x-2 rounded-md py-2 text-xs font-semibold transition-all duration-200
                  ${
                    activeTab === 'extracted'
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }
                `}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Extracted Metadata</span>
              </button>
            ) : null}
            <button
              onClick={() => setActiveTab('general')}
              className={`flex-1 flex items-center justify-center space-x-2 rounded-md py-2 text-xs font-semibold transition-all duration-200
                ${
                  activeTab === 'general'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }
              `}
            >
              <Info className="h-3.5 w-3.5" />
              <span>General properties</span>
            </button>
            <button
              onClick={() => setActiveTab('raw')}
              className={`flex-1 flex items-center justify-center space-x-2 rounded-md py-2 text-xs font-semibold transition-all duration-200
                ${
                  activeTab === 'raw'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }
              `}
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>Raw JSON</span>
            </button>
          </div>

          {/* Tab Contents */}
          <AnimatePresence mode="wait">
            {activeTab === 'general' && (
              <motion.div
                key="general-tab"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs space-y-4">
                  <h3 className="text-sm font-bold text-zinc-900 border-b border-zinc-100 pb-2 flex items-center space-x-2">
                    <Info className="h-4 w-4 text-zinc-500" />
                    <span>Browser File API Diagnostics</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">File Name</p>
                      <p className="text-sm font-medium text-zinc-800 break-all">{metadata.general.name}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">File Size</p>
                      <p className="text-sm font-medium text-zinc-800 font-mono">
                        {metadata.general.size.toLocaleString()} Bytes ({formatBytes(metadata.general.size)})
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">MIME Content Type</p>
                      <p className="text-sm font-medium text-zinc-800 font-mono">{metadata.general.type || 'Unknown'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">File Extension</p>
                      <p className="text-sm font-medium text-zinc-800 font-mono">
                        .{metadata.general.extension || 'none'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">Last Modified</p>
                      <p className="text-sm font-medium text-zinc-800 flex items-center space-x-1.5">
                        <Calendar className="h-4 w-4 text-zinc-400" />
                        <span>{metadata.general.lastModifiedDateFormatted}</span>
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">Epoch Timestamp</p>
                      <p className="text-sm font-medium text-zinc-800 font-mono">{metadata.general.lastModified}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'extracted' && (
              <motion.div
                key="extracted-tab"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* 1. IMAGE METADATA CARD (EXIF + DIMENSIONS) */}
                {isImage && metadata.image && (
                  <div className="space-y-4">
                    {/* Basic Dimensions Card */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
                      <h3 className="text-sm font-bold text-zinc-900 border-b border-zinc-100 pb-2.5 flex items-center space-x-2 mb-4">
                        <ImageIcon className="h-4 w-4 text-indigo-500" />
                        <span>Image Dimensions</span>
                      </h3>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="bg-zinc-50 border border-zinc-100 p-3 rounded-xl">
                          <p className="text-[10px] font-semibold text-zinc-400 uppercase">Width</p>
                          <p className="text-base font-bold text-zinc-800 font-mono mt-1">{metadata.image.width}px</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-100 p-3 rounded-xl">
                          <p className="text-[10px] font-semibold text-zinc-400 uppercase">Height</p>
                          <p className="text-base font-bold text-zinc-800 font-mono mt-1">{metadata.image.height}px</p>
                        </div>
                        <div className="bg-zinc-50 border border-zinc-100 p-3 rounded-xl">
                          <p className="text-[10px] font-semibold text-zinc-400 uppercase">Aspect Ratio</p>
                          <p className="text-base font-bold text-zinc-800 font-mono mt-1">{metadata.image.aspectRatio}</p>
                        </div>
                      </div>
                    </div>

                    {/* EXIF Data Viewfinder Layout */}
                    <div className="rounded-2xl border border-zinc-300 bg-zinc-950 text-zinc-100 p-5 shadow-md relative overflow-hidden">
                      {/* Corner viewfinder lines */}
                      <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-zinc-500" />
                      <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-zinc-500" />
                      <div className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-zinc-500" />
                      <div className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-zinc-500" />

                      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
                        <h3 className="text-xs font-bold tracking-wider text-zinc-400 uppercase flex items-center space-x-2">
                          <Camera className="h-4 w-4 text-zinc-300 animate-pulse" />
                          <span>EXIF CAMERA SPECIFICATION</span>
                        </h3>
                        <span className="text-[10px] font-mono text-zinc-500">
                          {metadata.image.hasExif ? 'EXIF INTEGRITY ACTIVE' : 'NO EXIF TAGS FOUND'}
                        </span>
                      </div>

                      {metadata.image.hasExif && metadata.image.exif ? (
                        <div className="space-y-4">
                          {/* Main Camera Model Banner */}
                          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                            <p className="text-[10px] font-semibold text-zinc-500 tracking-wider uppercase">CAMERA BODY</p>
                            <h4 className="text-lg font-bold text-white mt-1">
                              {metadata.image.exif.make || 'Unknown Make'} {metadata.image.exif.model || 'Unknown Model'}
                            </h4>
                            {metadata.image.exif.lensModel && (
                              <p className="text-xs text-zinc-400 mt-1 font-sans">
                                <span className="text-zinc-600 font-semibold mr-1">LENS:</span>
                                {metadata.image.exif.lensModel}
                              </p>
                            )}
                          </div>

                          {/* Settings Capsule Strip (Like Flickr) */}
                          <div className="grid grid-cols-4 gap-2">
                            <div className="bg-zinc-900/50 border border-zinc-900 p-2.5 rounded-lg text-center">
                              <p className="text-[9px] text-zinc-500 uppercase">Exposure</p>
                              <p className="text-xs font-bold text-zinc-200 font-mono mt-1 truncate">
                                {metadata.image.exif.exposureTime || 'N/A'}
                              </p>
                            </div>
                            <div className="bg-zinc-900/50 border border-zinc-900 p-2.5 rounded-lg text-center">
                              <p className="text-[9px] text-zinc-500 uppercase">Aperture</p>
                              <p className="text-xs font-bold text-zinc-200 font-mono mt-1 truncate">
                                {metadata.image.exif.fNumber ? `f/${metadata.image.exif.fNumber}` : metadata.image.exif.aperture || 'N/A'}
                              </p>
                            </div>
                            <div className="bg-zinc-900/50 border border-zinc-900 p-2.5 rounded-lg text-center">
                              <p className="text-[9px] text-zinc-500 uppercase">ISO Speed</p>
                              <p className="text-xs font-bold text-zinc-200 font-mono mt-1 truncate">
                                {metadata.image.exif.iso ? `ISO ${metadata.image.exif.iso}` : 'N/A'}
                              </p>
                            </div>
                            <div className="bg-zinc-900/50 border border-zinc-900 p-2.5 rounded-lg text-center">
                              <p className="text-[9px] text-zinc-500 uppercase">Focal Length</p>
                              <p className="text-xs font-bold text-zinc-200 font-mono mt-1 truncate">
                                {metadata.image.exif.focalLength || 'N/A'}
                              </p>
                            </div>
                          </div>

                          {/* Technical List Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs border-t border-zinc-900">
                            {metadata.image.exif.dateTimeOriginal && (
                              <div className="flex justify-between items-center py-1 border-b border-zinc-900/50">
                                <span className="text-zinc-500">Date/Time Original:</span>
                                <span className="font-mono text-zinc-300">{metadata.image.exif.dateTimeOriginal}</span>
                              </div>
                            )}
                            {metadata.image.exif.software && (
                              <div className="flex justify-between items-center py-1 border-b border-zinc-900/50">
                                <span className="text-zinc-500">Software:</span>
                                <span className="text-zinc-300 max-w-[150px] truncate" title={metadata.image.exif.software}>
                                  {metadata.image.exif.software}
                                </span>
                              </div>
                            )}
                            {metadata.image.exif.flash && (
                              <div className="flex justify-between items-center py-1 border-b border-zinc-900/50">
                                <span className="text-zinc-500">Flash Status:</span>
                                <span className="text-zinc-300">{metadata.image.exif.flash}</span>
                              </div>
                            )}
                          </div>

                          {/* GPS Coordinate Mapping Location */}
                          {metadata.image.exif.gps && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-indigo-950/40 border border-indigo-900/60 rounded-xl p-3.5 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <MapPin className="h-4 w-4 text-indigo-400" />
                                  <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">GEO-LOCATION TELEMETRY</span>
                                </div>
                                {metadata.image.exif.gps.altitude !== undefined && (
                                  <span className="text-[10px] font-mono bg-indigo-900 text-indigo-200 px-2 py-0.5 rounded border border-indigo-800">
                                    Alt: {metadata.image.exif.gps.altitude}m
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                                <div className="font-mono text-zinc-300 space-y-0.5 text-left">
                                  <p>LAT: <span className="text-white">{metadata.image.exif.gps.latitude}°</span></p>
                                  <p>LNG: <span className="text-white">{metadata.image.exif.gps.longitude}°</span></p>
                                </div>
                                {metadata.image.exif.gps.googleMapsUrl && (
                                  <a
                                    href={metadata.image.exif.gps.googleMapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1.5 px-3 rounded-lg text-xs shadow-sm transition-all focus:outline-none"
                                  >
                                    <span>Google Maps</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-zinc-500 space-y-1">
                          <Info className="h-8 w-8 mx-auto stroke-1" />
                          <p className="text-sm">Metadata properties omitted or empty.</p>
                          <p className="text-[11px] text-zinc-600">The file has no embedded EXIF exchange tag header.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. PDF DOCUMENT METADATA CARD */}
                {isPdf && metadata.pdf && (
                  <div className="space-y-4">
                    {/* Page Metric Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Page Count</p>
                        <p className="text-2xl font-black text-zinc-800 font-sans mt-1 flex items-center justify-center space-x-1.5">
                          <BookOpen className="h-5 w-5 text-emerald-500" />
                          <span>{metadata.pdf.pageCount}</span>
                        </p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">PDF Engine</p>
                        <p className="text-md font-bold text-zinc-800 font-mono mt-2">
                          v{metadata.pdf.pdfVersion || 'Unknown'}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Security</p>
                        <p className="text-sm font-bold mt-2 flex items-center justify-center space-x-1">
                          {metadata.pdf.isEncrypted ? (
                            <span className="text-red-600 flex items-center space-x-1">
                              <Shield className="h-4 w-4 text-red-500" />
                              <span>Encrypted</span>
                            </span>
                          ) : (
                            <span className="text-emerald-600 flex items-center space-x-1">
                              <Shield className="h-4 w-4 text-emerald-500" />
                              <span>Open Standard</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Rich Document Properties */}
                    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs space-y-4">
                      <h3 className="text-sm font-bold text-zinc-900 border-b border-zinc-100 pb-2.5 flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-emerald-500" />
                        <span>Document Metadata Elements</span>
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">TITLE</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 break-words">
                            {metadata.pdf.title || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">AUTHOR</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 break-words">
                            {metadata.pdf.author || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">SUBJECT</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 break-words">
                            {metadata.pdf.subject || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">KEYWORDS</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 break-words">
                            {metadata.pdf.keywords || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">CREATOR SYSTEM</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 truncate" title={metadata.pdf.creator}>
                            {metadata.pdf.creator || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">PRODUCER ENGINE</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 truncate" title={metadata.pdf.producer}>
                            {metadata.pdf.producer || <span className="text-zinc-400 italic">None Provided</span>}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">CREATION DATE</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 flex items-center space-x-1.5">
                            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                            <span>{metadata.pdf.creationDateFormatted || <span className="text-zinc-400 italic">N/A</span>}</span>
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-zinc-400">MODIFICATION DATE</p>
                          <p className="text-sm font-medium text-zinc-800 bg-zinc-50 px-2.5 py-2 rounded-lg border border-zinc-100 flex items-center space-x-1.5">
                            <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                            <span>{metadata.pdf.modificationDateFormatted || <span className="text-zinc-400 italic">N/A</span>}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. TEXT DIAGNOSTICS CARD */}
                {isText && metadata.text && (
                  <div className="space-y-4">
                    {/* Text Count Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4.5 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Characters</p>
                        <p className="text-xl font-bold text-zinc-800 font-mono mt-1">{metadata.text.charCount}</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4.5 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Words</p>
                        <p className="text-xl font-bold text-zinc-800 font-mono mt-1">{metadata.text.wordCount}</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4.5 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Lines</p>
                        <p className="text-xl font-bold text-zinc-800 font-mono mt-1">{metadata.text.lineCount}</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4.5 text-center shadow-xs">
                        <p className="text-[10px] font-semibold text-zinc-400 uppercase">Paragraphs</p>
                        <p className="text-xl font-bold text-zinc-800 font-mono mt-1">{metadata.text.paragraphCount}</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'raw' && (
              <motion.div
                key="raw-tab"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="space-y-4 text-left"
              >
                <div className="rounded-2xl border border-zinc-200 bg-zinc-900 p-4 shadow-sm relative group overflow-hidden">
                  <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-1 pb-3.5 mb-3.5">
                    <span className="text-[10px] font-mono text-zinc-500">SERIALIZED JSON DICTIONARY</span>
                    <button
                      onClick={handleCopy}
                      className="text-[10px] font-mono text-zinc-400 hover:text-white flex items-center space-x-1 bg-zinc-800 py-1 px-2.5 rounded hover:bg-zinc-700 transition-colors focus:outline-none"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-auto text-left">
                    <pre className="font-mono text-xs text-indigo-300 leading-normal selection:bg-zinc-800">
                      <code>{getRawJsonText()}</code>
                    </pre>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

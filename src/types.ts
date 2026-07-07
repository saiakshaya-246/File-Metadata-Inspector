/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GeneralMetadata {
  name: string;
  size: number;
  type: string;
  extension: string;
  lastModified: number;
  lastModifiedDateFormatted: string;
}

export interface ExifMetadata {
  make?: string;
  model?: string;
  software?: string;
  dateTimeOriginal?: string;
  exposureTime?: string;
  fNumber?: number;
  iso?: number;
  shutterSpeed?: string;
  aperture?: string;
  focalLength?: string;
  flash?: string;
  lensModel?: string;
  gps?: {
    latitude?: number;
    longitude?: number;
    altitude?: number;
    googleMapsUrl?: string;
  };
}

export interface ImageMetadata {
  width: number;
  height: number;
  aspectRatio: string;
  hasExif: boolean;
  exif?: ExifMetadata;
}

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDateFormatted?: string;
  modificationDateFormatted?: string;
  pageCount?: number;
  pdfVersion?: string;
  isEncrypted?: boolean;
}

export interface TextMetadata {
  charCount: number;
  wordCount: number;
  lineCount: number;
  paragraphCount: number;
  contentPreview: string;
}

export interface FileMetadataResult {
  id: string;
  general: GeneralMetadata;
  image?: ImageMetadata;
  pdf?: PdfMetadata;
  text?: TextMetadata;
  fileObject?: File; // Keep reference to file if needed for preview
  previewUrl?: string;
}

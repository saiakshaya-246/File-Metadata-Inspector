/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import EXIF from 'exif-js';
import { PDFDocument } from 'pdf-lib';
import {
  FileMetadataResult,
  GeneralMetadata,
  ImageMetadata,
  PdfMetadata,
  TextMetadata,
  ExifMetadata,
} from '../types';

/**
 * Format bytes into readable format
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Get file extension from file name
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}

/**
 * Calculate greatest common divisor
 */
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/**
 * Get visual Aspect Ratio string
 */
export function getAspectRatioString(width: number, height: number): string {
  if (!width || !height) return 'Unknown';
  const r = gcd(width, height);
  const wRatio = width / r;
  const hRatio = height / r;

  const ratio = width / height;
  if (Math.abs(ratio - 16 / 9) < 0.02) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.02) return '9:16';
  if (Math.abs(ratio - 4 / 3) < 0.02) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.02) return '3:4';
  if (Math.abs(ratio - 1) < 0.01) return '1:1 (Square)';
  if (Math.abs(ratio - 3 / 2) < 0.02) return '3:2';
  if (Math.abs(ratio - 2 / 3) < 0.02) return '2:3';
  if (Math.abs(ratio - 21 / 9) < 0.02) return '21:9';

  return `${wRatio}:${hRatio}`;
}

/**
 * Format Exposure Time (e.g. 0.008 -> 1/125s)
 */
function formatExposureTime(exposureTime: any): string {
  if (!exposureTime) return '';
  
  // If it is already a rational representation or a fraction string
  if (typeof exposureTime === 'string') {
    return exposureTime.includes('/') ? exposureTime : `${exposureTime}s`;
  }
  
  if (typeof exposureTime === 'number') {
    if (exposureTime >= 1) {
      return `${exposureTime}s`;
    }
    const denominator = Math.round(1 / exposureTime);
    return `1/${denominator}s`;
  }

  // Handle exif-js fraction object (e.g., {numerator, denominator})
  if (typeof exposureTime === 'object' && exposureTime !== null) {
    const num = exposureTime.numerator ?? exposureTime.num;
    const den = exposureTime.denominator ?? exposureTime.den;
    if (num !== undefined && den !== undefined) {
      if (num === 1) return `1/${den}s`;
      const val = num / den;
      return val >= 1 ? `${val.toFixed(1)}s` : `1/${Math.round(den / num)}s`;
    }
  }

  return String(exposureTime);
}

/**
 * Convert EXIF GPS degrees/minutes/seconds to decimal degrees
 */
function convertDMSToDD(dms: any, ref: string): number | undefined {
  if (!dms || !Array.isArray(dms) || dms.length < 3) return undefined;
  
  const getVal = (val: any): number => {
    if (typeof val === 'number') return val;
    if (typeof val === 'object' && val !== null) {
      const num = val.numerator ?? val.num;
      const den = val.denominator ?? val.den;
      if (num !== undefined && den !== undefined && den !== 0) {
        return num / den;
      }
    }
    const parsed = parseFloat(String(val));
    return isNaN(parsed) ? 0 : parsed;
  };

  const d = getVal(dms[0]);
  const m = getVal(dms[1]);
  const s = getVal(dms[2]);

  let dd = d + m / 60.0 + s / 3600.0;
  if (ref === 'S' || ref === 'W') {
    dd = dd * -1;
  }
  return dd;
}

/**
 * Format F-Number (Aperture)
 */
function formatFNumber(fnum: any): number | undefined {
  if (!fnum) return undefined;
  if (typeof fnum === 'number') return fnum;
  if (typeof fnum === 'object') {
    const num = fnum.numerator ?? fnum.num;
    const den = fnum.denominator ?? fnum.den;
    if (num && den) return num / den;
  }
  const parsed = parseFloat(String(fnum));
  return isNaN(parsed) ? undefined : parsed;
}

/**
 * Extends the browser file metadata with EXIF, PDF, or Text parsing
 */
export async function extractMetadata(file: File): Promise<FileMetadataResult> {
  const extension = getFileExtension(file.name);
  const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;

  const general: GeneralMetadata = {
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    extension,
    lastModified: file.lastModified,
    lastModifiedDateFormatted: new Date(file.lastModified).toLocaleString(),
  };

  const result: FileMetadataResult = {
    id: crypto.randomUUID(),
    general,
    fileObject: file,
    previewUrl,
  };

  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || extension === 'pdf';
  const isText =
    file.type.startsWith('text/') ||
    ['json', 'js', 'ts', 'tsx', 'jsx', 'csv', 'md', 'xml', 'yaml', 'yml', 'css', 'html'].includes(extension);

  // 1. Process Images
  if (isImage) {
    try {
      const dimensions = await getImageDimensions(file);
      const exifData = await getExifData(file);
      
      result.image = {
        width: dimensions.width,
        height: dimensions.height,
        aspectRatio: getAspectRatioString(dimensions.width, dimensions.height),
        hasExif: !!exifData,
        exif: exifData || undefined,
      };
    } catch (err) {
      console.error('Error extracting image dimensions or EXIF:', err);
      // Fallback if dimensions load fails
      result.image = {
        width: 0,
        height: 0,
        aspectRatio: 'Unknown',
        hasExif: false,
      };
    }
  }

  // 2. Process PDFs
  if (isPdf) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      // Use ignoreEncryption to prevent crashes on encrypted PDFs
      const pdfDoc = await PDFDocument.load(arrayBuffer, { 
        updateMetadata: false,
        ignoreEncryption: true
      });

      const title = pdfDoc.getTitle();
      const author = pdfDoc.getAuthor();
      const subject = pdfDoc.getSubject();
      const keywords = pdfDoc.getKeywords();
      const creator = pdfDoc.getCreator();
      const producer = pdfDoc.getProducer();
      
      let creationDateFormatted: string | undefined;
      try {
        const creationDate = pdfDoc.getCreationDate();
        if (creationDate) creationDateFormatted = creationDate.toLocaleString();
      } catch (e) {
        creationDateFormatted = undefined;
      }

      let modificationDateFormatted: string | undefined;
      try {
        const modDate = pdfDoc.getModificationDate();
        if (modDate) modificationDateFormatted = modDate.toLocaleString();
      } catch (e) {
        modificationDateFormatted = undefined;
      }

      const pageCount = pdfDoc.getPageCount();
      const isEncrypted = pdfDoc.isEncrypted;

      // Extract version from headers
      let pdfVersion = '1.4';
      try {
        const headerSlice = file.slice(0, 32);
        const headerText = await headerSlice.text();
        const versionMatch = headerText.match(/%PDF-([0-9.]+)/);
        if (versionMatch) pdfVersion = versionMatch[1];
      } catch {
        // Fallback
      }

      result.pdf = {
        title: title || undefined,
        author: author || undefined,
        subject: subject || undefined,
        keywords: keywords || undefined,
        creator: creator || undefined,
        producer: producer || undefined,
        creationDateFormatted,
        modificationDateFormatted,
        pageCount,
        pdfVersion,
        isEncrypted,
      };
    } catch (err: any) {
      console.error('Error parsing PDF metadata:', err);
      result.pdf = {
        isEncrypted: String(err?.message || '').toLowerCase().includes('encrypted') || undefined,
        pdfVersion: 'Unknown',
        pageCount: 0,
      };
    }
  }

  // 3. Process Text documents
  if (isText) {
    try {
      const text = await file.text();
      const charCount = text.length;
      const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
      const lineCount = text.split(/\r\n|\r|\n/).length;
      const paragraphCount = text.split(/\n\s*\n/).filter((p) => p.trim() !== '').length;
      
      result.text = {
        charCount,
        wordCount,
        lineCount,
        paragraphCount,
        contentPreview: text.slice(0, 2000), // Rich preview (up to 2000 chars)
      };
    } catch (err) {
      console.error('Error reading file as text:', err);
    }
  }

  return result;
}

/**
 * Retrieve Image Width and Height
 */
function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = (err) => {
      reject(err);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/**
 * Retrieve Image EXIF data using exif-js
 */
function getExifData(file: File): Promise<ExifMetadata | null> {
  return new Promise((resolve) => {
    // exif-js needs a binary or File input
    EXIF.getData(file as any, function (this: any) {
      try {
        const tags = EXIF.getAllTags(this);
        if (!tags || Object.keys(tags).length === 0) {
          resolve(null);
          return;
        }

        const make = tags.Make ? String(tags.Make).trim() : undefined;
        const model = tags.Model ? String(tags.Model).trim() : undefined;
        const software = tags.Software ? String(tags.Software).trim() : undefined;
        const dateTimeOriginal = tags.DateTimeOriginal ? String(tags.DateTimeOriginal).trim() : undefined;
        
        const exposureTime = tags.ExposureTime ? formatExposureTime(tags.ExposureTime) : undefined;
        const fNumber = formatFNumber(tags.FNumber);
        
        let iso: number | undefined;
        if (tags.ISOSpeedRatings) {
          iso = typeof tags.ISOSpeedRatings === 'number' 
            ? tags.ISOSpeedRatings 
            : Array.isArray(tags.ISOSpeedRatings) 
              ? tags.ISOSpeedRatings[0] 
              : parseInt(String(tags.ISOSpeedRatings));
        }

        // Shutter Speed Formula: 1 / (2 ^ ShutterSpeedValue)
        let shutterSpeed: string | undefined;
        if (tags.ShutterSpeedValue) {
          const sVal = typeof tags.ShutterSpeedValue === 'number' 
            ? tags.ShutterSpeedValue 
            : parseFloat(String(tags.ShutterSpeedValue));
          if (!isNaN(sVal)) {
            const sec = Math.pow(2, -sVal);
            shutterSpeed = sec >= 1 ? `${sec.toFixed(1)}s` : `1/${Math.round(1 / sec)}s`;
          }
        }

        // Aperture Formula: 2 ^ (ApertureValue / 2)
        let aperture: string | undefined;
        if (tags.ApertureValue) {
          const aVal = typeof tags.ApertureValue === 'number' 
            ? tags.ApertureValue 
            : parseFloat(String(tags.ApertureValue));
          if (!isNaN(aVal)) {
            const fValue = Math.pow(2, aVal / 2);
            aperture = `f/${fValue.toFixed(1)}`;
          }
        }

        // Focal Length (e.g. 24 -> 24mm)
        let focalLength: string | undefined;
        if (tags.FocalLength) {
          const fLen = typeof tags.FocalLength === 'number' 
            ? tags.FocalLength 
            : parseFloat(String(tags.FocalLength));
          if (!isNaN(fLen)) {
            focalLength = `${fLen}mm`;
          }
        }

        const lensModel = tags.LensModel ? String(tags.LensModel).trim() : undefined;

        // Flash description
        let flash: string | undefined;
        if (tags.Flash !== undefined) {
          const flashVal = parseInt(String(tags.Flash));
          // Common EXIF flash modes
          if ((flashVal & 1) === 1) {
            flash = 'Fired';
          } else if ((flashVal & 1) === 0) {
            flash = 'Did not fire';
          } else {
            flash = `Mode ${flashVal}`;
          }
        }

        // Parsing GPS
        let gps: ExifMetadata['gps'] | undefined;
        if (tags.GPSLatitude && tags.GPSLongitude) {
          const lat = convertDMSToDD(tags.GPSLatitude, tags.GPSLatitudeRef);
          const lng = convertDMSToDD(tags.GPSLongitude, tags.GPSLongitudeRef);
          
          let alt: number | undefined;
          if (tags.GPSAltitude) {
            let aVal = typeof tags.GPSAltitude === 'number' 
              ? tags.GPSAltitude 
              : parseFloat(String(tags.GPSAltitude));
            if (!isNaN(aVal)) {
              const altRef = tags.GPSAltitudeRef;
              if (altRef === 1 || altRef === '\x01') {
                aVal = -aVal; // Below sea level
              }
              alt = parseFloat(aVal.toFixed(1));
            }
          }

          if (lat !== undefined && lng !== undefined) {
            // High precision coordinate strings
            const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
            gps = {
              latitude: parseFloat(lat.toFixed(6)),
              longitude: parseFloat(lng.toFixed(6)),
              altitude: alt,
              googleMapsUrl,
            };
          }
        }

        resolve({
          make,
          model,
          software,
          dateTimeOriginal,
          exposureTime,
          fNumber,
          iso,
          shutterSpeed,
          aperture,
          focalLength,
          flash,
          lensModel,
          gps,
        });
      } catch (err) {
        console.error('Error parsing EXIF data tags:', err);
        resolve(null);
      }
    });
  });
}

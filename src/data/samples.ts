/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FileMetadataResult } from '../types';

export const SAMPLE_FILES: FileMetadataResult[] = [
  {
    id: 'sample-1-fuji-photo',
    general: {
      name: 'fujifilm_xt4_mt_fuji.jpg',
      size: 4718592, // 4.5 MB
      type: 'image/jpeg',
      extension: 'jpg',
      lastModified: 1781742725000,
      lastModifiedDateFormatted: '5/18/2026, 2:32:05 PM',
    },
    image: {
      width: 6240,
      height: 4160,
      aspectRatio: '3:2',
      hasExif: true,
      exif: {
        make: 'FUJIFILM',
        model: 'X-T4',
        software: 'Digital Camera X-T4 Ver 1.40',
        dateTimeOriginal: '2026:05:18 14:32:05',
        exposureTime: '1/250s',
        fNumber: 4,
        iso: 160,
        shutterSpeed: '1/250s',
        aperture: 'f/4.0',
        focalLength: '35mm',
        flash: 'Did not fire',
        lensModel: 'XF18-55mmF2.8-4 R LM OIS',
        gps: {
          latitude: 35.3606, // Mt Fuji, Japan
          longitude: 138.7274,
          altitude: 3776, // Mt Fuji Elevation!
          googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=35.3606,138.7274',
        },
      },
    },
    previewUrl: 'https://images.unsplash.com/photo-1578637382444-a9c01da440e9?q=80&w=1000&auto=format&fit=crop', // A beautiful Fuji scenery photo
  },
  {
    id: 'sample-2-transformer-pdf',
    general: {
      name: 'attention_is_all_you_need.pdf',
      size: 1258291, // 1.2 MB
      type: 'application/pdf',
      extension: 'pdf',
      lastModified: 1497210800000,
      lastModifiedDateFormatted: '6/12/2017, 12:00:00 PM',
    },
    pdf: {
      title: 'Attention Is All You Need',
      author: 'Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, Illia Polosukhin',
      subject: 'Invention of the Transformer Architecture',
      keywords: 'Attention mechanism, Transformer, Deep learning, NLP, Machine Translation',
      creator: 'LaTeX with hyperref',
      producer: 'pdfTeX-1.40.15',
      creationDateFormatted: '6/12/2017, 12:00:00 PM',
      modificationDateFormatted: '6/15/2017, 3:30:10 PM',
      pageCount: 15,
      pdfVersion: '1.5',
      isEncrypted: false,
    },
  },
  {
    id: 'sample-3-app-config',
    general: {
      name: 'app_config_production.json',
      size: 1540,
      type: 'application/json',
      extension: 'json',
      lastModified: 1782294900000,
      lastModifiedDateFormatted: '7/01/2026, 9:55:00 AM',
    },
    text: {
      charCount: 1540,
      wordCount: 182,
      lineCount: 45,
      paragraphCount: 4,
      contentPreview: `{
  "app": {
    "name": "File Metadata Extractor",
    "version": "1.0.0",
    "environment": "production",
    "offline_ready": true,
    "security": {
      "cors_enabled": true,
      "max_file_size_bytes": 104857600
    }
  },
  "parser_engine": {
    "exif_enabled": true,
    "pdf_parsing": "pdf-lib-client",
    "image_extraction": {
      "canvas_sampling": true,
      "color_palette_extract": 5,
      "aspect_ratio_gcd": true
    },
    "text_diagnostics": {
      "word_count": true,
      "line_count": true,
      "preview_cutoff_chars": 2000
    }
  },
  "modules": [
    "GeneralPropsExtractor",
    "ExifJsModule",
    "PdfLibModule",
    "TextAnalyzer"
  ],
  "theme": {
    "mode": "slate-clean-light",
    "typography": "Inter",
    "accents": "indigo-600"
  }
}`,
    },
  },
];

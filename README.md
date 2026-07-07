# File Metadata Extractor

A secure, offline-first web application designed to extract, analyze, and display rich metadata from uploaded files (specifically optimized for **Images**, **PDF Documents**, and **Text/Code files**). All processing is executed **100% client-side** using standard browser File APIs, ensuring your personal files never leave your computer.

---

## 🌟 Key Features

*   **100% Client-Side Sandbox:** Uses local array buffer readers and binary slicers. Your files are never sent to a cloud server.
*   **Image EXIF Decoder:** Decodes deep camera exchangeable image file format (EXIF) tags using `exif-js`:
    *   **Camera Hardware:** Body make, model, lens profile, and software version.
    *   **Exposure Metrics:** Aperture ($f$-stops), exposure shutter speed fractions, ISO ratings, focal lengths, and flash modes.
    *   **GPS Telemetry:** Decodes latitude, longitude, and altitude coordinate systems into decimal degrees, complete with active links to view locations on **Google Maps**.
*   **Interactive Image Color Palette Sampler:** Draws images onto an offline canvas to sample pixel coordinates, generating a real-time, 5-color aesthetic palette from the uploaded image.
*   **PDF Catalog Tree Explorer:** Slices document array bytes using `pdf-lib` to query page counts, encrypted statuses, metadata tags (Title, Author, Subject, Keywords), and creation/modification stamps.
*   **Text & Code Analyzer:** Computes line counts, word counts, paragraph divisions, character counts, and displays a responsive raw code preview window.
*   **Instant Playable Samples:** Pre-packaged rich mock files (Fujifilm JPEG with EXIF + GPS, Scientific Attention-Transformer PDF, and a JSON configuration) are embedded for immediate playground testing with a single click.
*   **Structured Metadata Export:** Export extracted data as a formatted `.json` file or copy it to the clipboard.

---

## 🛠️ Architecture & Core Dependencies

The application is built on a highly modular React + Vite + TypeScript framework:

*   **UI Framework:** React 19, Tailwind CSS v4 (with custom typography configuration)
*   **EXIF Parsing:** `exif-js` (Advanced client-side binary EXIF array decoder)
*   **PDF Slicing:** `pdf-lib` (Client-side PDF document compiler and info reader)
*   **Animation System:** `motion/react` (Smooth canvas transitions and active modal step effects)
*   **Icons:** `lucide-react` (Lightweight, elegant SVG indicators)

---

## 🚀 Local Setup Instructions

To run the application locally on your computer, follow these simple steps:

### Prerequisites

*   **Node.js:** Ensure Node.js (version 18 or higher) is installed.
*   **npm or yarn:** Package managers to download dependencies.

### Installation & Run

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/m-akshaya/file-metadata-extractor.git
    cd file-metadata-extractor
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Start the Local Development Server:**
    ```bash
    npm run dev
    ```

4.  **Open in your Browser:**
    Navigate to the local dev URL printed in your terminal (usually `http://localhost:3000` or `http://localhost:5173`).

### Production Build

To build the application for deployment as an optimized, static client-side single-page application (SPA):

```bash
npm run build
```
This compiles all files and outputs optimized static assets in the `dist/` directory, ready to be hosted on any web server (GitHub Pages, Netlify, Vercel, Cloud Run).

---

## 🔒 Security & Privacy

Since all extraction modules (`exif-js`, `pdf-lib`, and Browser File APIs) run entirely on the client, this application operates inside your browser's security sandbox. No network requests are made containing file contents, making it safe for processing private personal documents or highly confidential imagery.

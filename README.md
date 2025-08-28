# Benefits Card Creator

An interactive web application for creating customized benefits cards by modifying PDF templates. Upload your template, visually mark logo and text positions, and generate personalized cards with your company information.

## Features

- **Interactive PDF Template Setup**: Click and drag to visually mark logo and text positions
- **Multiple Logo Support**: Handle multiple logo positions with individual scaling
- **Dynamic Text Replacement**: Replace phone numbers and website addresses
- **Real-time Preview**: See your selections highlighted on the PDF
- **Responsive Design**: Works on desktop and tablet devices
- **Instant Download**: Generated cards download automatically

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **PDF Processing**: pdf-lib for PDF manipulation
- **PDF Rendering**: pdfjs-dist for interactive viewing
- **File Upload**: react-dropzone for drag-and-drop functionality

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd pdf-template-modifier
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

### 1. Upload Template
- Drag and drop your PDF template or click to browse
- The template will be loaded for configuration

### 2. Configure Positions
- Click "Configure Template & Generate" to open the interactive editor
- Use "Select Logos" mode to highlight logo areas (blue boxes)
- Use "Select Text" mode to highlight text areas (green boxes)
- Adjust scaling for each logo position
- Set font sizes for text areas

### 3. Upload Assets
- Upload your new company logo (PNG or JPG)
- Enter your company information (name, phone, website)

### 4. Generate Cards
- Click "Generate Benefits Card" to create your customized PDF
- The file will automatically download

## Deployment

### Vercel Deployment

This project is configured for easy deployment on Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Vercel will automatically detect the Vite configuration and deploy

### Manual Build

To build for production:

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/
│   ├── FileUpload.tsx          # Drag-and-drop file upload
│   ├── InteractivePDFViewer.tsx # Interactive PDF editor
│   └── PDFProcessor.tsx        # Main processing component
├── services/
│   └── PDFService.ts           # PDF manipulation logic
├── types/
│   └── pdf.ts                  # TypeScript interfaces
├── App.tsx                     # Main application component
└── main.tsx                    # Application entry point
```

## Configuration

The application uses a visual configuration system where you:
- Mark logo positions by clicking and dragging on the PDF
- Set individual scaling factors for each logo
- Mark text positions for phone numbers and websites
- Configure font sizes for text areas

## Browser Support

- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please open an issue on GitHub.

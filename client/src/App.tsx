import { useState, useRef, useEffect } from 'react';
import { crawlUrl, generateImage } from './lib/api';
import type { GenerateSettings } from './types';

const DEFAULT_SETTINGS: GenerateSettings = {
  template: 'minimal',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  accentColor: '#3b82f6',
  font: 'Inter',
};

function App() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<'crawling' | 'generating' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);

  // Feature #5: Ref for preview section to scroll to
  const previewRef = useRef<HTMLDivElement>(null);

  // Feature #26: Ref to track if a request is already in progress (prevent double-clicks)
  const isRequestInProgress = useRef(false);

  // Feature #5: Scroll to preview section when image is generated
  useEffect(() => {
    if (generatedImage && previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [generatedImage]);

  // Validate URL format
  const validateUrl = (value: string): string | null => {
    if (!value.trim()) {
      return null; // Empty is OK until submission
    }

    try {
      const urlObj = new URL(value);
      // Must be http or https
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return 'URL must use HTTP or HTTPS protocol';
      }
      return null;
    } catch {
      return 'Please enter a valid URL (e.g., https://example.com)';
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError(null);
    }
    // Clear submission error when user starts typing
    if (error) {
      setError(null);
    }
  };

  const handleUrlBlur = () => {
    setTouched(true);
    // Validate URL format on blur (Feature #15)
    const validationErr = validateUrl(url);
    if (validationErr) {
      setValidationError(validationErr);
    }
  };

  const handleGenerate = async () => {
    setTouched(true);

    // Check for empty URL (Feature #19)
    if (!url.trim()) {
      setError('Please enter a URL to generate an OG image');
      return;
    }

    // Validate URL format (Feature #15)
    const validationErr = validateUrl(url);
    if (validationErr) {
      setValidationError(validationErr);
      return;
    }

    // Feature #26: Prevent double-clicks - check if request is already in progress
    if (isRequestInProgress.current) {
      return;
    }

    // Mark request as in progress immediately (synchronous, prevents race conditions)
    isRequestInProgress.current = true;

    setIsLoading(true);
    setError(null);
    setValidationError(null);
    setGeneratedImage(null);
    setCurrentUrl(url);

    try {
      // Step 1: Crawl the URL
      setLoadingStage('crawling');
      const crawlResult = await crawlUrl(url);

      // Step 2: Generate the image
      setLoadingStage('generating');
      const generateResult = await generateImage(
        {
          title: crawlResult.title,
          description: crawlResult.description,
        },
        DEFAULT_SETTINGS
      );

      setGeneratedImage(generateResult.image);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate image');
    } finally {
      setIsLoading(false);
      setLoadingStage(null);
      // Reset the request flag so new requests can be made
      isRequestInProgress.current = false;
    }
  };

  const handleClear = () => {
    setUrl('');
    setError(null);
    setValidationError(null);
    setTouched(false);
    setGeneratedImage(null);
  };

  // Feature #6: Start Over - Navigate back to input section
  const handleStartOver = () => {
    setGeneratedImage(null);
    setError(null);
    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Focus on URL input
    const urlInput = document.querySelector('input[type="url"]') as HTMLInputElement;
    urlInput?.focus();
  };

  // Feature #13: Download image as PNG file
  const handleDownload = () => {
    if (!generatedImage) return;

    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = generatedImage;

    // Generate filename from URL
    let filename = 'og-image.png';
    if (currentUrl) {
      try {
        const urlObj = new URL(currentUrl);
        const domain = urlObj.hostname.replace('www.', '');
        filename = `${domain}-og-image.png`;
      } catch {
        // If URL parsing fails, use default filename
      }
    }

    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-900">
            OG Image Generator
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* URL Input Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Generate OG Images from Any URL
            </h2>
            <p className="text-gray-600">
              Paste a URL and we'll create a beautiful Open Graph image for social sharing
            </p>
          </div>

          {/* URL Input */}
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="url"
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                onBlur={handleUrlBlur}
                placeholder="https://example.com"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${
                  validationError
                    ? 'border-red-500 focus:border-red-500'
                    : touched && url
                    ? 'border-green-500 focus:border-green-500'
                    : 'border-gray-300 focus:border-blue-500'
                }`}
                disabled={isLoading}
                aria-invalid={validationError ? 'true' : 'false'}
                aria-describedby={validationError ? 'url-error' : undefined}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={isLoading || !url.trim()}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Generating...' : 'Generate'}
            </button>
            {url && (
              <button
                onClick={handleClear}
                disabled={isLoading}
                className="px-4 py-3 text-gray-600 hover:text-gray-900 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Validation Error (Feature #15) */}
          {validationError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700" role="alert" id="url-error">
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>{validationError}</span>
              </div>
            </div>
          )}

          {/* Submission Error (Feature #19) */}
          {error && !validationError && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700" role="alert">
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Preview Section - Feature #5: Ref for scrolling */}
        {generatedImage && (
          <div ref={previewRef} className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-8 scroll-mt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Preview</h3>
              {/* Feature #6: Start Over / New URL button */}
              <button
                onClick={handleStartOver}
                className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
              >
                ← New URL
              </button>
            </div>
            <div className="aspect-[1200/630] bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={generatedImage}
                alt="Generated OG Image"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-4 flex justify-center gap-3">
              <button
                onClick={handleDownload}
                className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                Download PNG
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600">
                {loadingStage === 'crawling' ? 'Crawling website...' : 'Generating your OG image...'}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

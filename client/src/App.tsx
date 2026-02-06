import { useState, useRef, useEffect } from 'react';
import { crawlUrl, generateImage } from './lib/api';
import type { GenerateSettings, Template } from './types';

const DEFAULT_SETTINGS: GenerateSettings = {
  template: 'minimal',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  accentColor: '#3b82f6',
  font: 'Inter',
};

const TEMPLATES: { value: Template; label: string; description: string }[] = [
  { value: 'minimal', label: 'Minimal', description: 'Clean, minimal design with lots of whitespace' },
  { value: 'bold', label: 'Bold', description: 'Bold, impactful design with strong typography' },
  { value: 'gradient', label: 'Gradient', description: 'Modern gradient background with vibrant colors' },
  { value: 'dark', label: 'Dark', description: 'Dark theme with sophisticated feel' },
];

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Playfair Display', label: 'Playfair' },
  { value: 'Space Grotesk', label: 'Space Grotesk' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono' },
];

function App() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<'crawling' | 'generating' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<{ filename: string; timestamp: number } | null>(null);

  // Customization state (Features #9, #10, #11)
  const [settings, setSettings] = useState<GenerateSettings>(DEFAULT_SETTINGS);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [crawledContent, setCrawledContent] = useState<{ title: string; description: string } | null>(null);
  const [showCustomization, setShowCustomization] = useState(false);

  // Feature #5: Ref for preview section to scroll to
  const previewRef = useRef<HTMLDivElement>(null);

  // Feature #26: Ref to track if a request is already in progress (prevent double-clicks)
  const isRequestInProgress = useRef(false);

  // Feature #27: Ref to track if download is already in progress (prevent rapid download clicks)
  const isDownloadInProgress = useRef(false);

  // Feature #5: Scroll to preview section when image is generated
  useEffect(() => {
    if (generatedImage && previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [generatedImage]);

  // Validate URL format (Feature #30: Auto-prepend https:// if missing protocol)
  const normalizeUrl = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) {
      return trimmed;
    }

    // If URL doesn't start with http:// or https://, auto-prepend https://
    if (!/^https?:\/\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }

    return trimmed;
  };

  // Validate URL format
  const validateUrl = (value: string): string | null => {
    if (!value.trim()) {
      return null; // Empty is OK until submission
    }

    const normalized = normalizeUrl(value);

    try {
      const urlObj = new URL(normalized);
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

    // Feature #30: Normalize URL (auto-prepend https:// if missing)
    const normalizedUrl = normalizeUrl(url);

    setIsLoading(true);
    setError(null);
    setValidationError(null);
    setGeneratedImage(null);
    setDownloadSuccess(null);
    setCurrentUrl(normalizedUrl);

    try {
      // Step 1: Crawl the URL
      setLoadingStage('crawling');
      const crawlResult = await crawlUrl(normalizedUrl);

      // Store crawled content for regeneration (Features #9, #10, #11)
      setCrawledContent({
        title: crawlResult.title,
        description: crawlResult.description,
      });
      setEditedTitle(crawlResult.title);
      setEditedDescription(crawlResult.description);

      // Step 2: Generate the image
      setLoadingStage('generating');
      const generateResult = await generateImage(
        {
          title: crawlResult.title,
          description: crawlResult.description,
        },
        settings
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
    setDownloadSuccess(null);
  };

  // Feature #6: Start Over - Navigate back to input section
  const handleStartOver = () => {
    setGeneratedImage(null);
    setError(null);
    setCrawledContent(null);
    setEditedTitle('');
    setEditedDescription('');
    setSettings(DEFAULT_SETTINGS);
    setShowCustomization(false);
    setDownloadSuccess(null);
    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Focus on URL input
    const urlInput = document.querySelector('input[type="url"]') as HTMLInputElement;
    urlInput?.focus();
  };

  // Features #9, #10, #11: Regenerate image with custom settings
  const handleRegenerate = async () => {
    if (!crawledContent) return;

    // Feature #26: Prevent double-clicks
    if (isRequestInProgress.current) {
      return;
    }

    isRequestInProgress.current = true;
    setIsLoading(true);
    setError(null);
    setDownloadSuccess(null);

    try {
      setLoadingStage('generating');
      const generateResult = await generateImage(
        {
          title: editedTitle,
          description: editedDescription,
        },
        settings
      );

      setGeneratedImage(generateResult.image);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to regenerate image');
    } finally {
      setIsLoading(false);
      setLoadingStage(null);
      isRequestInProgress.current = false;
    }
  };

  // Update a single setting
  const updateSetting = <K extends keyof GenerateSettings>(key: K, value: GenerateSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Feature #32: Validate hex color format (#RRGGBB or #RGB)
  const isValidHexColor = (value: string): boolean => {
    const hexRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
    return hexRegex.test(value);
  };

  // Feature #32: Update color setting with validation
  const updateColorSetting = (key: keyof GenerateSettings, value: string) => {
    // Allow empty value (for clearing)
    if (!value.trim()) {
      updateSetting(key, value);
      return;
    }
    // Validate hex format before updating
    if (isValidHexColor(value)) {
      updateSetting(key, value);
    }
    // If invalid, don't update (silently reject invalid input)
  };

  // Feature #13: Download image as PNG file
  const handleDownload = () => {
    if (!generatedImage) return;

    // Feature #27: Prevent multiple rapid downloads - check if download is already in progress
    if (isDownloadInProgress.current) {
      return;
    }

    // Mark download as in progress immediately (synchronous, prevents race conditions)
    isDownloadInProgress.current = true;
    setIsDownloading(true);

    // Clear any previous success message
    setDownloadSuccess(null);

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

    // Feature #35: Show success message after download
    setTimeout(() => {
      setDownloadSuccess({
        filename,
        timestamp: Date.now(),
      });
      // Reset the download flag and loading state after a short delay to allow new downloads
      isDownloadInProgress.current = false;
      setIsDownloading(false);
    }, 500);

    // Feature #35: Auto-dismiss success message after 4 seconds
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 4500);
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
              <div className="flex gap-2">
                {/* Feature #6: Start Over / New URL button */}
                <button
                  onClick={handleStartOver}
                  className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  ← New URL
                </button>
              </div>
            </div>
            <div className="aspect-[1200/630] bg-gray-100 rounded-lg overflow-hidden mb-6">
              <img
                src={generatedImage}
                alt="Generated OG Image"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Customization Panel - Features #9, #10, #11 */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-semibold text-gray-900">Customize</h4>
                <button
                  onClick={() => setShowCustomization(!showCustomization)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {showCustomization ? 'Hide' : 'Show'}
                </button>
              </div>

              {showCustomization && (
                <div className="space-y-6">
                  {/* Feature #9: Template Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Template Style</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {TEMPLATES.map((template) => (
                        <button
                          key={template.value}
                          onClick={() => updateSetting('template', template.value)}
                          className={`p-3 rounded-lg border-2 text-left transition-all ${
                            settings.template === template.value
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium text-sm">{template.label}</div>
                          <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feature #10: Color Pickers */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Background Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings.backgroundColor}
                          onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                          className="w-12 h-10 rounded cursor-pointer border border-gray-300"
                        />
                        <input
                          type="text"
                          value={settings.backgroundColor}
                          onChange={(e) => updateColorSetting('backgroundColor', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="#ffffff"
                          pattern="^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$"
                          title="Enter a valid hex color (e.g., #ffffff or #fff)"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings.textColor}
                          onChange={(e) => updateSetting('textColor', e.target.value)}
                          className="w-12 h-10 rounded cursor-pointer border border-gray-300"
                        />
                        <input
                          type="text"
                          value={settings.textColor}
                          onChange={(e) => updateColorSetting('textColor', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="#1f2937"
                          pattern="^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$"
                          title="Enter a valid hex color (e.g., #1f2937 or #1f2)"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings.accentColor}
                          onChange={(e) => updateSetting('accentColor', e.target.value)}
                          className="w-12 h-10 rounded cursor-pointer border border-gray-300"
                        />
                        <input
                          type="text"
                          value={settings.accentColor}
                          onChange={(e) => updateColorSetting('accentColor', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="#3b82f6"
                          pattern="^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$"
                          title="Enter a valid hex color (e.g., #3b82f6 or #3b8)"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Font Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Font Style</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {FONT_OPTIONS.map((font) => (
                        <button
                          key={font.value}
                          onClick={() => updateSetting('font', font.value)}
                          className={`px-4 py-2 rounded-lg border-2 text-sm transition-all ${
                            settings.font === font.value
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feature #11: Text Editing */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title
                        <span className="text-gray-400 font-normal ml-2">
                          ({editedTitle.length}/200)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={editedTitle}
                        onChange={(e) => {
                          // Feature #31: Limit title to 200 characters
                          if (e.target.value.length <= 200) {
                            setEditedTitle(e.target.value);
                          }
                        }}
                        maxLength={200}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Enter title..."
                      />
                      {editedTitle.length >= 180 && (
                        <p className="text-sm text-amber-600 mt-1">
                          {editedTitle.length >= 200 ? 'Maximum length reached' : 'Approaching character limit'}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        placeholder="Enter description..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                <button
                  onClick={handleRegenerate}
                  disabled={isLoading}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Regenerating...' : 'Regenerate with Settings'}
                </button>
                <button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isDownloading ? 'Downloading...' : 'Download PNG'}
                </button>
              </div>

              {/* Feature #35: Download Success Message */}
              {downloadSuccess && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg transition-all duration-300 ease-out animate-fade-in">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-800">Download complete!</p>
                      <p className="text-sm text-green-700 mt-1">
                        Saved as <span className="font-mono">{downloadSuccess.filename}</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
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

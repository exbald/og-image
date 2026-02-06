import { CrawlResult, GenerateContent, GenerateSettings, GenerateResult } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function crawlUrl(url: string): Promise<CrawlResult> {
  const response = await fetch(`${API_BASE_URL}/api/crawl`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to crawl URL');
  }

  return response.json();
}

export async function generateImage(
  content: GenerateContent,
  settings: GenerateSettings
): Promise<GenerateResult> {
  const response = await fetch(`${API_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content, settings }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate image');
  }

  return response.json();
}

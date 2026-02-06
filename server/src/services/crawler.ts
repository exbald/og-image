import axios from 'axios';
import * as cheerio from 'cheerio';

export interface CrawlResult {
  title: string;
  description: string;
  ogTags: {
    'og:title'?: string;
    'og:description'?: string;
    'og:image'?: string;
    'og:type'?: string;
    'og:url'?: string;
  };
  headings: string[];
}

export async function crawlUrl(url: string): Promise<CrawlResult> {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; OGImageGenerator/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
      },
      validateStatus: (status) => {
        if (status === 404) {
          throw new Error('404 - Page not found');
        }
        if (status === 403) {
          throw new Error('403 - Access blocked');
        }
        if (status === 429) {
          throw new Error('429 - Too many requests');
        }
        if (status === 451) {
          throw new Error('451 - Unavailable for legal reasons');
        }
        return status >= 200 && status < 300;
      },
    });

    const $ = cheerio.load(response.data);

    // Extract title
    const ogTitle = $('meta[property="og:title"]').attr('content');
    const twitterTitle = $('meta[name="twitter:title"]').attr('content');
    const htmlTitle = $('title').text().trim();
    const title = ogTitle || twitterTitle || htmlTitle || 'Untitled Page';

    // Extract description
    const ogDescription = $('meta[property="og:description"]').attr('content');
    const metaDescription = $('meta[name="description"]').attr('content');
    const twitterDescription = $('meta[name="twitter:description"]').attr('content');
    const description = ogDescription || metaDescription || twitterDescription || '';

    // Extract OG tags
    const ogTags: CrawlResult['ogTags'] = {};
    $('meta[property^="og:"]').each((_, el) => {
      const property = $(el).attr('property') as keyof CrawlResult['ogTags'];
      const content = $(el).attr('content');
      if (property && content) {
        ogTags[property] = content;
      }
    });

    // Extract headings for context
    const headings: string[] = [];
    $('h1, h2').each((i, el) => {
      if (i < 5) {
        const text = $(el).text().trim();
        if (text) {
          headings.push(text);
        }
      }
    });

    return {
      title,
      description,
      ogTags,
      headings,
    };
  } catch (error) {
    // Handle network errors that might indicate blocking
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNREFUSED') {
        throw new Error('Connection refused. The website may be blocking access or is unavailable. Please try a different URL.');
      }
      if (error.code === 'ENOTFOUND') {
        throw new Error('Website not found. Please check the URL and try again.');
      }
      if (error.code === 'ETIMEDOUT') {
        throw new Error('Connection timeout. The website took too long to respond. Please try again or use a different URL.');
      }
      // Re-throw axios errors with their original message
      throw error;
    }
    // Re-throw any other errors
    throw error;
  }
}

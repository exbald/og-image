import { Router, Request, Response } from 'express';
import { crawlUrl } from '../services/crawler.js';

const router = Router();

interface CrawlRequest {
  url: string;
}

router.post('/crawl', async (req: Request<object, object, CrawlRequest>, res: Response) => {
  try {
    const { url } = req.body;

    if (!url) {
      res.status(400).json({ error: 'URL is required' });
      return;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      res.status(400).json({ error: 'Invalid URL format' });
      return;
    }

    const result = await crawlUrl(url);
    res.json(result);
  } catch (error) {
    console.error('Crawl error:', error);

    if (error instanceof Error) {
      if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
        res.status(408).json({ error: 'Request timeout. The website took too long to respond. Please try again or use a different URL.' });
        return;
      }
      if (error.message.includes('404') || error.message.includes('ENOTFOUND')) {
        res.status(404).json({ error: 'Page not found. Please check the URL and try again.' });
        return;
      }
      if (error.message.includes('blocked') || error.message.includes('403') || error.message.includes('ECONNREFUSED')) {
        res.status(403).json({
          error: 'Access blocked. This website may be blocking automated crawlers or is unavailable. Please try a different URL.'
        });
        return;
      }
      if (error.message.includes('429')) {
        res.status(429).json({
          error: 'Too many requests. This website is rate-limiting access. Please wait a moment and try again, or try a different URL.'
        });
        return;
      }
      if (error.message.includes('451')) {
        res.status(451).json({
          error: 'Unavailable for legal reasons. This website cannot be accessed due to legal restrictions. Please try a different URL.'
        });
        return;
      }
    }

    res.status(500).json({ error: 'Failed to crawl URL. Please try again or check if the URL is accessible.' });
  }
});

export default router;

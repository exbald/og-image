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
      if (error.message.includes('timeout')) {
        res.status(408).json({ error: 'Request timeout. The website took too long to respond.' });
        return;
      }
      if (error.message.includes('404')) {
        res.status(404).json({ error: 'Page not found. Please check the URL.' });
        return;
      }
      if (error.message.includes('blocked') || error.message.includes('403')) {
        res.status(403).json({ error: 'Access blocked. The website may be blocking automated requests.' });
        return;
      }
    }

    res.status(500).json({ error: 'Failed to crawl URL. Please try again.' });
  }
});

export default router;

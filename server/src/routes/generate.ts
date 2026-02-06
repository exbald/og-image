import { Router, Request, Response } from 'express';
import { generateImage } from '../services/imageGenerator.js';

const router = Router();

interface GenerateSettings {
  template: 'minimal' | 'bold' | 'gradient' | 'dark';
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  font: string;
}

interface GenerateRequest {
  content: {
    title: string;
    description: string;
  };
  settings: GenerateSettings;
}

router.post('/generate', async (req: Request<object, object, GenerateRequest>, res: Response) => {
  try {
    const { content, settings } = req.body;

    if (!content || !content.title) {
      res.status(400).json({ error: 'Content with title is required' });
      return;
    }

    const result = await generateImage(content, settings);
    res.json(result);
  } catch (error) {
    console.error('Generate error:', error);

    if (error instanceof Error) {
      const errorMsg = error.message.toLowerCase();
      if (errorMsg.includes('api key') || errorMsg.includes('google_ai_api_key')) {
        res.status(401).json({ error: 'API key is invalid or missing. Please check your GOOGLE_AI_API_KEY.' });
        return;
      }
      if (errorMsg.includes('rate limit')) {
        res.status(429).json({ error: 'Rate limit exceeded. Please try again in a moment.' });
        return;
      }
    }

    res.status(500).json({ error: 'Failed to generate image. Please try again.' });
  }
});

export default router;

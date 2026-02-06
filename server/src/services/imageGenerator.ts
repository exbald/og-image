import { GoogleGenerativeAI } from '@google/generative-ai';

interface GenerateSettings {
  template: 'minimal' | 'bold' | 'gradient' | 'dark';
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  font: string;
}

interface GenerateContent {
  title: string;
  description: string;
}

interface GenerateResult {
  image: string;
}

const templatePrompts: Record<string, string> = {
  minimal: 'Clean, minimal design with lots of whitespace, subtle typography, professional and elegant',
  bold: 'Bold, impactful design with strong typography, high contrast, attention-grabbing',
  gradient: 'Modern gradient background, vibrant colors transitioning smoothly, contemporary feel',
  dark: 'Dark theme with deep blacks and grays, light text, sophisticated and sleek',
};

export async function generateImage(
  content: GenerateContent,
  settings: GenerateSettings
): Promise<GenerateResult> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;

  if (!apiKey) {
    throw new Error('GOOGLE_AI_API_KEY environment variable is not set');
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  // Use Gemini 2.0 Flash for image generation (Nano Banana Pro equivalent)
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash-exp',
  });

  const templateStyle = templatePrompts[settings.template] || templatePrompts.minimal;

  const prompt = `Generate a professional Open Graph social media preview image with these specifications:

DIMENSIONS: 1200x630 pixels (standard OG image size)

CONTENT:
- Title: "${content.title}"
- Tagline/Description: "${content.description || 'Visit our website'}"

STYLE:
- ${templateStyle}
- Background color preference: ${settings.backgroundColor}
- Text color preference: ${settings.textColor}
- Accent color for highlights: ${settings.accentColor}
- Typography style: ${settings.font} font family feel

REQUIREMENTS:
- Text must be large and readable at small sizes
- Include visual elements that complement the title
- Professional quality suitable for social media sharing
- Clean composition with clear visual hierarchy
- The title should be the most prominent element`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['image', 'text'],
      },
    } as Parameters<typeof model.generateContent>[0]);

    const response = result.response;
    const candidates = response.candidates;

    if (!candidates || candidates.length === 0) {
      throw new Error('No image generated');
    }

    // Extract image from response
    const parts = candidates[0].content?.parts || [];
    for (const part of parts) {
      if ('inlineData' in part && part.inlineData) {
        const { data, mimeType } = part.inlineData;
        return {
          image: `data:${mimeType};base64,${data}`,
        };
      }
    }

    throw new Error('No image data in response');
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
}

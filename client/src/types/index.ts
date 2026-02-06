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

export interface GenerateSettings {
  template: 'minimal' | 'bold' | 'gradient' | 'dark';
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  font: string;
}

export interface GenerateContent {
  title: string;
  description: string;
}

export interface GenerateResult {
  image: string;
}

export type Template = 'minimal' | 'bold' | 'gradient' | 'dark';
export type Font = 'inter' | 'playfair' | 'space-grotesk' | 'jetbrains-mono';

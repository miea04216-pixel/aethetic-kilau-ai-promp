export type ThemeType = 'simple' | 'industrial' | 'cartoon' | 'game';

export interface Photo {
  id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  dateAdded: string;
}

export interface ThemeConfig {
  name: string;
  bgClass: string;
  textClass: string;
  cardClass: string;
  buttonClass: string;
  fontClass: string;
  borderClass: string;
}

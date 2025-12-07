import { Photo, ThemeConfig, ThemeType } from './types';

// Helper to generate photos with aesthetic dummy data
const generatePhotos = (): Photo[] => {
  const photos: Photo[] = [
    {
      id: '1',
      url: 'https://images.unsplash.com/photo-1535498730771-e735b998cd64?w=800&q=80',
      title: 'Cyberpunk Cityscape',
      description: 'A futuristic city bathed in neon lights, rain slicked streets reflecting the vibrant colors of advertisements. High contrast, cinematic lighting.',
      category: 'Poster',
      dateAdded: new Date().toISOString()
    },
    {
      id: '2',
      url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
      title: 'Pastel Dream Fashion',
      description: 'Soft focus fashion portrait, pastel color palette, dreamy atmosphere, vintage film grain texture.',
      category: 'Profil',
      dateAdded: new Date().toISOString()
    },
    {
      id: '3',
      url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80',
      title: 'Romantic Sunset',
      description: 'A couple standing on a hill overlooking a vast valley during golden hour. Warm tones, silhouette style, emotional atmosphere.',
      category: 'Pasangan',
      dateAdded: new Date().toISOString()
    },
    {
      id: '4',
      url: 'https://images.unsplash.com/photo-1492633423870-43d1cd2775eb?w=800&q=80',
      title: 'Minimalist Portrait',
      description: 'Clean studio background, sharp focus on facial features, monochrome styling with a single splash of red color.',
      category: 'Profil',
      dateAdded: new Date().toISOString()
    },
    {
      id: '5',
      url: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=800&q=80',
      title: 'Retro Gaming Station',
      description: '90s style gaming setup, CRT monitor glow, scattered cartridges, lo-fi aesthetic.',
      category: 'Poster',
      dateAdded: new Date().toISOString()
    },
    {
      id: '6',
      url: 'https://images.unsplash.com/photo-1621600411688-4be1e07d5600?w=800&q=80',
      title: 'Cozy Coffee Date',
      description: 'Two latte art cups on a wooden table, rain on the window, warm indoor lighting, cozy sweater texture.',
      category: 'Pasangan',
      dateAdded: new Date().toISOString()
    },
    {
      id: '7',
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80',
      title: 'Abstract Face Art',
      description: 'Artistic makeup, avant-garde style, geometric shapes painted on face, high fashion editorial look.',
      category: 'Profil',
      dateAdded: new Date().toISOString()
    },
    {
      id: '8',
      url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80',
      title: 'Vintage Movie Poster',
      description: 'Old school horror movie poster style, distressed paper texture, bold typography, ominous shadow figure.',
      category: 'Poster',
      dateAdded: new Date().toISOString()
    }
  ];
  return photos;
};

export const INITIAL_PHOTOS: Photo[] = generatePhotos();

export const THEMES: Record<ThemeType, ThemeConfig> = {
  simple: {
    name: 'Simple',
    bgClass: 'bg-gray-50',
    textClass: 'text-gray-900',
    cardClass: 'bg-white shadow-sm hover:shadow-md transition-shadow',
    buttonClass: 'bg-black text-white hover:bg-gray-800 rounded-lg',
    fontClass: 'font-sans',
    borderClass: 'border-gray-200 border'
  },
  industrial: {
    name: 'Industrial',
    bgClass: 'bg-industrial-bg',
    textClass: 'text-industrial-text',
    cardClass: 'bg-industrial-card border-2 border-industrial-accent/20 shadow-[4px_4px_0px_0px_rgba(214,211,209,0.2)]',
    buttonClass: 'bg-industrial-accent text-industrial-bg hover:bg-white uppercase tracking-widest rounded-none border-2 border-industrial-accent',
    fontClass: 'font-mono',
    borderClass: 'border-industrial-accent border-2 rounded-none'
  },
  cartoon: {
    name: 'Paper',
    bgClass: 'bg-white bg-paper-lines', // White background with lines
    textClass: 'text-black',
    // Paper look: Light Purple (Ungu Muda) card, thick black border, hard shadow
    cardClass: 'bg-purple-50 border-[3px] border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_0px_rgba(126,34,206,1)] transition-all',
    // Dark Purple accent button
    buttonClass: 'bg-cartoon-accent text-white font-bold border-[3px] border-black rounded-lg hover:bg-purple-800 active:translate-y-[2px] active:shadow-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all',
    fontClass: 'font-cartoon',
    borderClass: 'border-[3px] border-black rounded-lg'
  },
  game: {
    name: 'Game',
    bgClass: 'bg-game-bg',
    textClass: 'text-game-text',
    cardClass: 'bg-game-card border border-game-text shadow-[0px_0px_15px_rgba(6,182,212,0.3)] hover:shadow-[0px_0px_25px_rgba(217,70,239,0.5)] transition-all relative overflow-hidden',
    buttonClass: 'bg-transparent text-game-text border border-game-text hover:bg-game-text hover:text-game-bg uppercase tracking-widest shadow-[0_0_10px_rgba(6,182,212,0.5)]',
    fontClass: 'font-game',
    borderClass: 'border border-game-accent'
  }
};
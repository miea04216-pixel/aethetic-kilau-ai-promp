import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Download, AlertCircle, Key, Loader2, Image as ImageIcon, Upload, Trash2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { ThemeConfig } from '../types';

interface ImageGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeConfig: ThemeConfig;
  lang: 'id' | 'en';
}

const ImageGeneratorModal: React.FC<ImageGeneratorModalProps> = ({ isOpen, onClose, themeConfig, lang }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [referenceMimeType, setReferenceMimeType] = useState<string>('image/png');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    title: lang === 'id' ? 'AI Image Generator' : 'AI Image Generator',
    subtitle: lang === 'id' ? 'Buat atau edit gambar dengan Nano Banana Pro (Gemini 3 Pro)' : 'Create or edit images with Nano Banana Pro (Gemini 3 Pro)',
    promptLabel: lang === 'id' ? 'Deskripsi Gambar (Prompt)' : 'Image Description (Prompt)',
    promptPlaceholder: lang === 'id' ? 'Ceritakan gambar yang ingin Anda buat...' : 'Describe the image you want to create...',
    refImageLabel: lang === 'id' ? 'Gambar Referensi (Img2Img)' : 'Reference Image (Img2Img)',
    refImagePlaceholder: lang === 'id' ? 'Klik untuk upload gambar referensi' : 'Click to upload reference image',
    settings: lang === 'id' ? 'Pengaturan' : 'Settings',
    ratio: lang === 'id' ? 'Rasio Aspek' : 'Aspect Ratio',
    size: lang === 'id' ? 'Resolusi' : 'Resolution',
    generate: lang === 'id' ? 'Generate Gambar' : 'Generate Image',
    download: lang === 'id' ? 'Unduh' : 'Download',
    close: lang === 'id' ? 'Tutup' : 'Close',
    error: lang === 'id' ? 'Terjadi kesalahan' : 'An error occurred',
    generating: lang === 'id' ? 'Sedang memproses...' : 'Processing...',
    removeImage: lang === 'id' ? 'Hapus Gambar' : 'Remove Image'
  };

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setGeneratedImage(null);
      setError(null);
      // Optional: keep prompt and ref image or clear them
    }
  }, [isOpen]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
        setReferenceMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearReferenceImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReferenceImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !referenceImage) {
        setError(lang === 'id' ? 'Mohon isi prompt atau upload gambar.' : 'Please enter a prompt or upload an image.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      // Initialize with the provided API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const parts: any[] = [];

      // Add reference image if present (Img2Img)
      if (referenceImage) {
        // Extract base64 data (remove "data:image/xyz;base64,")
        const base64Data = referenceImage.split(',')[1];
        parts.push({
            inlineData: {
                mimeType: referenceMimeType,
                data: base64Data
            }
        });
      }

      // Add text prompt
      if (prompt.trim()) {
        parts.push({ text: prompt });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: parts
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: imageSize as any,
          }
        }
      });

      let foundImage = false;
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            const imageUrl = `data:image/png;base64,${base64EncodeString}`;
            setGeneratedImage(imageUrl);
            foundImage = true;
            break;
          }
        }
      }

      if (!foundImage) {
        throw new Error("No image data found in response. The model might have returned text only.");
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || t.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `kilau-ai-generated-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row ${themeConfig.cardClass} ${themeConfig.fontClass} p-0`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Side: Controls */}
        <div className="w-full md:w-1/2 flex flex-col bg-white border-b-2 md:border-b-0 md:border-r-2 border-black">
            {/* Header */}
            <div className="p-4 border-b-2 border-black bg-purple-50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-cartoon-accent text-white border-2 border-black rounded-md">
                        <Sparkles size={16} />
                    </div>
                    <span className="font-bold uppercase tracking-tight text-sm md:text-base">{t.title}</span>
                </div>
                <button onClick={onClose} className="md:hidden p-1 hover:bg-black/10 rounded-full">
                    <X size={20} />
                </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-5">
                {/* Prompt Input */}
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase opacity-70 flex items-center gap-1">
                        {t.promptLabel}
                        {referenceImage && <span className="text-cartoon-accent font-extrabold ml-1 text-[10px] border border-cartoon-accent px-1 rounded">+ IMG</span>}
                    </label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={t.promptPlaceholder}
                        className={`w-full p-3 h-28 bg-gray-50 resize-none outline-none focus:ring-2 focus:ring-purple-600 transition-all ${themeConfig.borderClass} text-sm`}
                    />
                </div>

                {/* Reference Image Input (Img2Img) */}
                <div className="space-y-2">
                     <label className="text-xs font-bold uppercase opacity-70">{t.refImageLabel}</label>
                     <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`
                            relative w-full h-24 border-2 border-dashed border-gray-300 rounded-lg 
                            hover:border-cartoon-accent hover:bg-purple-50 transition-all cursor-pointer
                            flex items-center justify-center overflow-hidden
                            ${referenceImage ? 'border-solid border-black' : ''}
                        `}
                     >
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            accept="image/*"
                            className="hidden" 
                        />
                        
                        {referenceImage ? (
                            <div className="relative w-full h-full group">
                                <img src={referenceImage} alt="Reference" className="w-full h-full object-cover opacity-80" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={clearReferenceImage}
                                        className="bg-red-500 text-white p-2 rounded-full border-2 border-white hover:scale-110 transition-transform"
                                        title={t.removeImage}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center text-gray-400 text-center p-2">
                                <Upload size={20} className="mb-1" />
                                <span className="text-[10px] font-bold uppercase">{t.refImagePlaceholder}</span>
                            </div>
                        )}
                     </div>
                </div>

                {/* Settings Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase opacity-70 block">{t.ratio}</label>
                        <select 
                            value={aspectRatio}
                            onChange={(e) => setAspectRatio(e.target.value)}
                            className={`w-full p-2 bg-white ${themeConfig.borderClass} outline-none cursor-pointer text-sm`}
                        >
                            <option value="1:1">Square (1:1)</option>
                            <option value="3:4">Portrait (3:4)</option>
                            <option value="4:3">Landscape (4:3)</option>
                            <option value="9:16">Mobile (9:16)</option>
                            <option value="16:9">Wide (16:9)</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase opacity-70 block">{t.size}</label>
                        <select 
                            value={imageSize}
                            onChange={(e) => setImageSize(e.target.value)}
                            className={`w-full p-2 bg-white ${themeConfig.borderClass} outline-none cursor-pointer text-sm`}
                        >
                            <option value="1K">Standard (1K)</option>
                            <option value="2K">High Res (2K)</option>
                            <option value="4K">Ultra Res (4K)</option>
                        </select>
                    </div>
                </div>

                {/* Error Box */}
                {error && (
                    <div className="p-3 bg-red-100 border-2 border-red-500 rounded-lg text-red-700 flex items-start gap-2 text-xs">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            {/* Footer Action */}
            <div className="p-4 border-t-2 border-black bg-gray-50">
                <button
                    onClick={handleGenerate}
                    disabled={isLoading || (!prompt.trim() && !referenceImage)}
                    className={`w-full py-3 text-base flex items-center justify-center gap-2 ${themeConfig.buttonClass} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    {isLoading ? (
                    <>
                        <Loader2 className="animate-spin" size={18} />
                        {t.generating}
                    </>
                    ) : (
                    <>
                        <Sparkles size={18} />
                        {t.generate}
                    </>
                    )}
                </button>
            </div>
        </div>

        {/* Right Side: Result / Placeholder */}
        <div className="w-full md:w-1/2 bg-gray-900 flex flex-col relative min-h-[300px] md:min-h-0">
             <button 
                onClick={onClose}
                className={`absolute top-4 right-4 z-10 p-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors hidden md:block`}
            >
                <X size={20} />
            </button>

            <div className="flex-1 flex items-center justify-center p-4 md:p-8">
                {generatedImage ? (
                    <div className="relative w-full h-full flex items-center justify-center animate-fade-in group">
                        <img 
                            src={generatedImage} 
                            alt="Generated" 
                            className="max-w-full max-h-full object-contain shadow-[0px_0px_50px_rgba(126,34,206,0.5)] border-4 border-black rounded-lg bg-grid-pattern"
                        />
                         <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 px-4 py-2 bg-white text-black font-bold rounded-full shadow-lg border-2 border-black hover:bg-cartoon-accent hover:text-white transition-colors"
                            >
                                <Download size={16} />
                                {t.download}
                            </button>
                         </div>
                    </div>
                ) : (
                    <div className="text-center text-white/20 flex flex-col items-center">
                        <div className="w-24 h-24 border-4 border-current border-dashed rounded-xl mb-4 flex items-center justify-center">
                            <ImageIcon size={48} />
                        </div>
                        <p className="font-bold text-lg uppercase tracking-widest">{t.title}</p>
                        <p className="text-sm font-sans mt-2 max-w-xs">{t.subtitle}</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ImageGeneratorModal;
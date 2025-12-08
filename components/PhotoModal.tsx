import React, { useState, useEffect } from 'react';
import { X, Save, Edit2, Download } from 'lucide-react';
import { Photo, ThemeConfig } from '../types';

interface PhotoModalProps {
  photo: Photo | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedPhoto: Photo) => void;
  themeConfig: ThemeConfig;
  lang: 'id' | 'en';
  isAdmin: boolean;
}

const PhotoModal: React.FC<PhotoModalProps> = ({ photo, isOpen, onClose, onSave, themeConfig, lang, isAdmin }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const t = {
    detailHeader: lang === 'id' ? 'Detail Prompt' : 'Prompt Details',
    edit: lang === 'id' ? 'Edit' : 'Edit',
    titleLabel: lang === 'id' ? 'Judul' : 'Title',
    descLabel: lang === 'id' ? 'Deskripsi' : 'Description',
    noTitle: lang === 'id' ? 'Tanpa Judul' : 'Untitled',
    noDesc: lang === 'id' ? 'Belum ada deskripsi.' : 'No description yet.',
    added: lang === 'id' ? 'Ditambahkan' : 'Added',
    save: lang === 'id' ? 'Simpan Perubahan' : 'Save Changes',
    cancel: lang === 'id' ? 'Batal' : 'Cancel',
    download: lang === 'id' ? 'Unduh Foto' : 'Download Photo',
    loginToEdit: lang === 'id' ? 'Login sebagai admin untuk mengedit' : 'Login as admin to edit'
  };

  useEffect(() => {
    if (photo) {
      setTitle(photo.title);
      setDescription(photo.description);
      setIsEditing(false);
    }
  }, [photo]);

  if (!isOpen || !photo) return null;

  const handleSave = () => {
    onSave({ ...photo, title, description });
    setIsEditing(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = photo.url;
    link.download = `kilau-ai-${photo.title.replace(/\s+/g, '-').toLowerCase()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div 
        className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto ${themeConfig.cardClass} ${themeConfig.fontClass} p-0 flex flex-col md:flex-row`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className={`absolute top-4 right-4 z-10 p-2 ${themeConfig.buttonClass} !rounded-full !w-10 !h-10 flex items-center justify-center`}
        >
          <X size={20} />
        </button>

        {/* Image Section */}
        <div className="w-full md:w-1/2 bg-black flex items-center justify-center select-none">
          <img 
            src={photo.url} 
            alt={photo.title} 
            className="max-h-[50vh] md:max-h-[80vh] object-contain w-full"
            onContextMenu={(e) => !isAdmin && e.preventDefault()}
            draggable={isAdmin}
          />
        </div>

        {/* Details Section */}
        <div className={`w-full md:w-1/2 p-8 flex flex-col ${themeConfig.textClass} bg-purple-50`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm opacity-50 uppercase tracking-wider">{t.detailHeader}</h2>
            
            <div className="flex gap-2">
              {isAdmin && (
                <button
                  onClick={handleDownload}
                  className={`flex items-center gap-2 px-3 py-1 text-xs ${themeConfig.borderClass} hover:bg-black hover:text-white transition-colors`}
                  title={t.download}
                >
                  <Download size={14} />
                </button>
              )}

              {isAdmin && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className={`flex items-center gap-2 px-3 py-1 text-xs ${themeConfig.borderClass}`}
                >
                  <Edit2 size={14} /> {t.edit}
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase opacity-70">{t.titleLabel}</label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full p-3 bg-transparent ${themeConfig.borderClass} focus:outline-none`}
                />
              ) : (
                <h1 className="text-3xl font-bold">{title || t.noTitle}</h1>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase opacity-70">{t.descLabel}</label>
              {isEditing ? (
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className={`w-full p-3 bg-transparent ${themeConfig.borderClass} focus:outline-none resize-none`}
                />
              ) : (
                <p className="text-lg leading-relaxed opacity-90 whitespace-pre-wrap">
                  {description || t.noDesc}
                </p>
              )}
            </div>
            
            <div className="pt-4 border-t border-gray-500/20">
              {!isAdmin && (
                <p className="text-xs italic opacity-50 mb-2">{t.loginToEdit}</p>
              )}
              <p className="text-xs opacity-50">ID: {photo.id}</p>
              <p className="text-xs opacity-50">{t.added}: {new Date(photo.dateAdded).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {isEditing && (
            <div className="mt-8 flex gap-4">
               <button 
                onClick={handleSave}
                className={`flex-1 py-3 flex items-center justify-center gap-2 ${themeConfig.buttonClass}`}
              >
                <Save size={18} /> {t.save}
              </button>
              <button 
                onClick={() => setIsEditing(false)}
                className={`px-6 py-3 opacity-60 hover:opacity-100 transition-opacity`}
              >
                {t.cancel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhotoModal;
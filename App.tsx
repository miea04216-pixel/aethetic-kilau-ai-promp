
import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Image as ImageIcon, Sparkles, Upload, Search, ChevronLeft, ChevronRight, Globe, Lock, LogOut, User, Key, X, ArrowRight } from 'lucide-react';
import { INITIAL_PHOTOS, THEMES } from './constants';
import { Photo } from './types';
import PhotoModal from './components/PhotoModal';

const CATEGORIES = ['All', 'Poster', 'Profil', 'Pasangan'];
const ITEMS_PER_PAGE = 100;

type Lang = 'id' | 'en';
type ViewState = 'landing' | 'gallery';

const TRANSLATIONS = {
  id: {
    subtitle: 'by KILAUAI',
    upload: 'Upload Banyak',
    searchPlaceholder: 'Cari prompt...',
    showing: 'Menampilkan',
    of: 'dari',
    foto: 'Prompt',
    resultsFor: 'Hasil pencarian untuk',
    emptyTitle: 'Galeri Kosong',
    emptyDesc: 'Belum ada foto yang diunggah. Login sebagai admin untuk menambahkan.',
    prev: 'Sebelumnya',
    next: 'Selanjutnya',
    page: 'Halaman',
    view: 'Lihat',
    noDesc: 'Tanpa deskripsi',
    newWork: 'Karya Baru #AI',
    autoDesc: 'Gambar ini ditambahkan secara otomatis oleh sistem KILAUAI. Klik untuk mengubah detail.',
    uploadNew: 'Upload Baru',
    uploadDesc: 'Foto diunggah dari perangkat lokal. Klik untuk menambahkan deskripsi.',
    adminLogin: 'Login',
    adminLogout: 'Logout',
    username: 'Username',
    password: 'Password',
    loginTitle: 'Login Admin',
    loginBtn: 'Masuk',
    cancel: 'Batal',
    wrongCreds: 'Username atau Password salah!',
    loginSuccess: 'Login berhasil sebagai Admin!',
    onlyAdmin: 'Hanya admin yang bisa upload',
    heroSub: 'Kumpulan prompt berkualitas tinggi untuk inspirasi kreativitas Anda.',
    ctaPrompt: '1000 PROMPT',
    welcome: 'SELAMAT DATANG DI KILAU AI APP',
    titleMain: 'KUMPULAN PROMPT'
  },
  en: {
    subtitle: 'by KILAUAI',
    upload: 'Bulk Upload',
    searchPlaceholder: 'Search prompts...',
    showing: 'Showing',
    of: 'of',
    foto: 'Prompts',
    resultsFor: 'Results for',
    emptyTitle: 'Gallery Empty',
    emptyDesc: 'No photos uploaded yet. Login as admin to add some.',
    prev: 'Previous',
    next: 'Next',
    page: 'Page',
    view: 'View',
    noDesc: 'No description',
    newWork: 'New Work #AI',
    autoDesc: 'This image was added automatically by KILAUAI. Click to edit details.',
    uploadNew: 'New Upload',
    uploadDesc: 'Photo uploaded from local device. Click to add description.',
    adminLogin: 'Login',
    adminLogout: 'Logout',
    username: 'Username',
    password: 'Password',
    loginTitle: 'Admin Login',
    loginBtn: 'Enter',
    cancel: 'Cancel',
    wrongCreds: 'Wrong Username or Password!',
    loginSuccess: 'Logged in as Admin!',
    onlyAdmin: 'Only admin can upload',
    heroSub: 'A collection of high-quality prompts for your creative inspiration.',
    ctaPrompt: '1000 PROMPT',
    welcome: 'WELCOME TO KILAU AI APP',
    titleMain: 'PROMPT COLLECTION'
  }
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [photos, setPhotos] = useState<Photo[]>(() => {
    const saved = localStorage.getItem('aesthetic_photos_v4');
    return saved ? JSON.parse(saved) : INITIAL_PHOTOS;
  });

  const [lang, setLang] = useState<Lang>('id');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  const themeConfig = THEMES['cartoon'];
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem('aesthetic_photos_v4', JSON.stringify(photos));
  }, [photos]);

  const handlePhotoUpdate = (updatedPhoto: Photo) => {
    setPhotos(prev => prev.map(p => p.id === updatedPhoto.id ? updatedPhoto : p));
    setSelectedPhoto(updatedPhoto);
  };

  const handlePhotoClick = (photo: Photo) => {
    setSelectedPhoto(photo);
    setIsModalOpen(true);
  };

  const toggleLang = () => setLang(prev => prev === 'id' ? 'en' : 'id');

  const handleLoginClick = () => {
    if (isAdmin) {
      setIsAdmin(false);
    } else {
      setIsLoginModalOpen(true);
      setUsernameInput('');
      setPasswordInput('');
    }
  };

  const submitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput === 'admin' && passwordInput === '@Hilo123') {
      setIsAdmin(true);
      setIsLoginModalOpen(false);
    } else {
      alert(t.wrongCreds);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newPhotos: Photo[] = (Array.from(files) as File[]).map((file, index) => {
        const url = URL.createObjectURL(file);
        return {
          id: `${Date.now()}-${index}`,
          url: url,
          title: file.name.split('.')[0] || t.uploadNew,
          description: t.uploadDesc,
          category: 'Profil',
          dateAdded: new Date().toISOString()
        };
      });
      setPhotos([...newPhotos, ...photos]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filteredPhotos = useMemo(() => {
    return photos.filter(photo => {
      const matchesSearch = photo.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            photo.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || photo.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [photos, searchQuery, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  const totalPages = Math.ceil(filteredPhotos.length / ITEMS_PER_PAGE);
  const paginatedPhotos = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPhotos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPhotos, currentPage]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white flex flex-col overflow-hidden">
        {/* Minimal Landing Nav */}
        <nav className="max-w-7xl mx-auto w-full px-6 py-8 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-black text-white rounded-xl shadow-[4px_4px_0px_0px_rgba(126,34,206,1)]">
              <Sparkles size={20} />
            </div>
            <span className="font-extrabold text-2xl tracking-tighter">KILAUAI TOOLS</span>
          </div>
          
          <button onClick={toggleLang} className="text-sm font-bold opacity-50 hover:opacity-100 transition-opacity">
            {lang.toUpperCase()}
          </button>
        </nav>

        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-6 -mt-10 relative">
          
          {/* 3D Bubble Title Section */}
          <div className="space-y-2 mb-10 animate-float">
            <h2 className="text-lg md:text-xl font-black text-purple-700 tracking-[0.2em] uppercase">
              {t.welcome}
            </h2>
            
            <h1 
              className="text-7xl md:text-9xl font-cartoon font-black leading-tight select-none"
              style={{
                textShadow: `
                  0 1px 0 #cccccc,
                  0 2px 0 #c5c5c5,
                  0 3px 0 #bbbbbb,
                  0 4px 0 #b1b1b1,
                  0 5px 0 #aaaaaa,
                  0 6px 1px rgba(0,0,0,.1),
                  0 0 5px rgba(0,0,0,.1),
                  0 1px 3px rgba(0,0,0,.3),
                  0 3px 5px rgba(0,0,0,.2),
                  0 5px 10px rgba(0,0,0,.25),
                  0 10px 10px rgba(0,0,0,.2),
                  0 20px 20px rgba(0,0,0,.15),
                  6px 6px 0px rgba(126,34,206,1)
                `
              }}
            >
              {t.titleMain}
            </h1>
          </div>

          <p className="max-w-md text-xl text-black/40 mb-12 font-medium leading-relaxed">
            {t.heroSub}
          </p>

          <button 
            onClick={() => setView('gallery')}
            className="group relative bg-black text-white px-14 py-6 rounded-2xl text-2xl font-black flex items-center gap-4 hover:scale-105 active:scale-95 transition-all shadow-[8px_8px_0px_0px_rgba(126,34,206,1)] hover:shadow-[12px_12px_0px_0px_rgba(126,34,206,1)]"
          >
            {t.ctaPrompt}
            <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
          </button>

          {/* Decorative Background Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 opacity-[0.03] pointer-events-none">
             <Sparkles size={600} strokeWidth={0.5} className="rotate-12" />
          </div>
        </main>

        {/* Simple Footer */}
        <footer className="w-full px-6 py-12 flex flex-col items-center justify-center opacity-30 gap-2">
          <p className="text-[10px] uppercase tracking-[0.3em] font-black">© 2025 KILAUAI TOOLS</p>
          <div className="h-1 w-12 bg-black rounded-full"></div>
        </footer>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
          }
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${themeConfig.bgClass} ${themeConfig.textClass} ${themeConfig.fontClass}`}>
      
      {/* Header */}
      <header className={`sticky top-0 z-30 backdrop-blur-md bg-opacity-95 border-b-2 border-black bg-cartoon-bg`}>
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
          
          {/* Top Row: Logo & Actions */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('landing')}>
              <div className={`p-2 rounded-lg bg-cartoon-accent border-2 border-black text-white`}>
                <Sparkles size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tighter uppercase leading-none">KILAUAI TOOLS</h1>
                <p className="text-[10px] opacity-60 tracking-widest uppercase mt-0.5">{t.subtitle}</p>
              </div>
            </div>

            <div className="flex gap-3 items-center flex-wrap justify-center">
              <button 
                onClick={toggleLang}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-bold transition-transform active:scale-95 bg-white border-2 border-black text-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50`}
              >
                <Globe size={16} />
                {lang === 'id' ? 'EN' : 'ID'}
              </button>

              <button 
                onClick={handleLoginClick}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-bold transition-transform active:scale-95 ${isAdmin ? 'bg-red-500 text-white' : 'bg-gray-200 text-black'} border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}
              >
                {isAdmin ? <LogOut size={16} /> : <Lock size={16} />}
                {isAdmin ? t.adminLogout : t.adminLogin}
              </button>

              {isAdmin && (
                <label className={`cursor-pointer flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-transform active:scale-95 ${themeConfig.buttonClass}`}>
                  <Upload size={16} />
                  <span className="hidden md:inline">{t.upload}</span>
                  <input type="file" className="hidden" accept="image/*" multiple onChange={handleFileUpload} />
                </label>
              )}
            </div>
          </div>

          {/* Bottom Row: Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="w-full md:w-96 flex gap-2">
              <div className="relative flex-1 group">
                <input 
                  type="text" 
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 bg-transparent outline-none focus:ring-2 focus:ring-purple-700 placeholder-black/50 transition-all ${themeConfig.borderClass}`}
                />
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 opacity-50 text-black`} size={18} />
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`
                    whitespace-nowrap px-4 py-1.5 text-sm font-bold transition-all
                    ${themeConfig.borderClass}
                    ${selectedCategory === cat 
                      ? 'bg-black text-white' 
                      : 'bg-transparent hover:bg-black/5'
                    }
                  `}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 pb-32">
        
        <div className="mb-8 flex flex-col items-center">
           <p className="text-sm opacity-60 mb-2">
             {t.showing} {filteredPhotos.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredPhotos.length)} {t.of} {filteredPhotos.length} {t.foto}
           </p>
           {searchQuery && (
             <p className="text-lg font-bold">{t.resultsFor} "{searchQuery}"</p>
           )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
          {paginatedPhotos.map((photo) => (
            <div 
              key={photo.id}
              onClick={() => handlePhotoClick(photo)}
              className={`
                group cursor-pointer flex flex-col overflow-hidden relative
                ${themeConfig.cardClass}
              `}
            >
              <div className="relative aspect-square overflow-hidden bg-gray-200 select-none">
                <img 
                  src={photo.url} 
                  alt={photo.title}
                  loading="lazy"
                  draggable={isAdmin}
                  onContextMenu={(e) => !isAdmin && e.preventDefault()}
                  className={`
                    w-full h-full object-cover transition-transform duration-700 
                    group-hover:scale-110 border-b-2 border-black
                  `}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className={`px-4 py-2 backdrop-blur-sm flex items-center gap-2 bg-cartoon-accent text-white border-2 border-black font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}>
                    <ImageIcon size={16} /> {t.view}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between bg-purple-50">
                <div>
                  <h3 className="font-bold truncate text-lg mb-1">{photo.title}</h3>
                  <p className="text-xs opacity-60 line-clamp-2">{photo.description || t.noDesc}</p>
                </div>
                <div className="mt-4 flex justify-between items-end">
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 bg-black text-white rotate-1 shadow-[2px_2px_0px_0px_rgba(126,34,206,1)]`}>
                    {photo.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredPhotos.length === 0 && (
          <div className="text-center py-20 opacity-50 border-2 border-dashed border-current rounded-lg bg-white/50">
            <h3 className="text-xl font-bold">{t.emptyTitle}</h3>
            <p className="mb-4">{t.emptyDesc}</p>
            {!isAdmin && (
              <button 
                onClick={handleLoginClick}
                className={`px-4 py-2 text-sm font-bold ${themeConfig.buttonClass}`}
              >
                {t.adminLogin}
              </button>
            )}
          </div>
        )}

        {filteredPhotos.length > 0 && (
          <div className="mt-12 flex justify-center items-center gap-6">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`
                flex items-center gap-2 px-6 py-3 transition-all
                ${themeConfig.buttonClass}
                ${currentPage === 1 ? 'opacity-50 cursor-not-allowed shadow-none translate-y-[2px]' : ''}
              `}
            >
              <ChevronLeft size={20} />
              {t.prev}
            </button>

            <span className="font-bold text-lg">
              {t.page} {currentPage} {t.of} {totalPages}
            </span>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`
                flex items-center gap-2 px-6 py-3 transition-all
                ${themeConfig.buttonClass}
                ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed shadow-none translate-y-[2px]' : ''}
              `}
            >
              {t.next}
              <ChevronRight size={20} />
            </button>
          </div>
        )}

      </main>

      {/* Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-md p-6 bg-white border-[3px] border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${themeConfig.fontClass} relative`}>
             <button 
                onClick={() => setIsLoginModalOpen(false)}
                className={`absolute top-4 right-4 p-1 hover:bg-gray-200 rounded-full transition-colors`}
              >
                <X size={20} />
             </button>
             
             <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
               <Lock size={24} /> {t.loginTitle}
             </h2>
             
             <form onSubmit={submitLogin} className="space-y-4">
               <div>
                 <label className="block text-sm font-bold mb-1 ml-1">{t.username}</label>
                 <div className="relative">
                   <User className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
                   <input 
                      type="text" 
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-50 outline-none focus:bg-white focus:ring-2 focus:ring-purple-600 transition-all border-[2px] border-black rounded-lg`}
                      placeholder="admin"
                   />
                 </div>
               </div>
               
               <div>
                 <label className="block text-sm font-bold mb-1 ml-1">{t.password}</label>
                 <div className="relative">
                   <Key className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" size={18} />
                   <input 
                      type="password" 
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 bg-gray-50 outline-none focus:bg-white focus:ring-2 focus:ring-purple-600 transition-all border-[2px] border-black rounded-lg`}
                      placeholder="••••••••"
                   />
                 </div>
               </div>

               <button 
                type="submit"
                className={`w-full mt-4 py-3 font-bold text-lg flex items-center justify-center gap-2 ${themeConfig.buttonClass}`}
               >
                 {t.loginBtn}
               </button>
             </form>
          </div>
        </div>
      )}

      <PhotoModal 
        isOpen={isModalOpen}
        photo={selectedPhoto}
        onClose={() => setIsModalOpen(false)}
        onSave={handlePhotoUpdate}
        themeConfig={themeConfig}
        lang={lang}
        isAdmin={isAdmin}
      />
    </div>
  );
};

export default App;

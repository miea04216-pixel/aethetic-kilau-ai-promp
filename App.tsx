import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Image as ImageIcon, Sparkles, Upload, Search, ChevronLeft, ChevronRight, Globe, Lock, LogOut, User, Key, X, Wand2 } from 'lucide-react';
import { INITIAL_PHOTOS, THEMES } from './constants';
import { Photo } from './types';
import PhotoModal from './components/PhotoModal';
import ImageGeneratorModal from './components/ImageGeneratorModal';

const CATEGORIES = ['All', 'Poster', 'Profil', 'Pasangan'];
const ITEMS_PER_PAGE = 100;

type Lang = 'id' | 'en';

const TRANSLATIONS = {
  id: {
    subtitle: 'by Kilau AI',
    upload: 'Upload Banyak',
    generate: 'Generate AI',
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
    autoDesc: 'Gambar ini ditambahkan secara otomatis oleh sistem Kilau AI. Klik untuk mengubah detail.',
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
    imgGenerator: 'Img Generator'
  },
  en: {
    subtitle: 'by Kilau AI',
    upload: 'Bulk Upload',
    generate: 'Generate AI',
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
    autoDesc: 'This image was added automatically by Kilau AI. Click to edit details.',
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
    imgGenerator: 'Img Generator'
  }
};

const App: React.FC = () => {
  // Initialize from localStorage or fallback to constants
  const [photos, setPhotos] = useState<Photo[]>(() => {
    const saved = localStorage.getItem('aesthetic_photos');
    return saved ? JSON.parse(saved) : INITIAL_PHOTOS;
  });

  const [lang, setLang] = useState<Lang>('id');
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Login State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Enforce Cartoon theme (Purple Paper)
  const themeConfig = THEMES['cartoon'];
  
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  const t = TRANSLATIONS[lang];

  // Persistence: Save to localStorage whenever photos change
  useEffect(() => {
    localStorage.setItem('aesthetic_photos', JSON.stringify(photos));
  }, [photos]);

  // Handle saving edits from the modal
  const handlePhotoUpdate = (updatedPhoto: Photo) => {
    setPhotos(prev => prev.map(p => p.id === updatedPhoto.id ? updatedPhoto : p));
    setSelectedPhoto(updatedPhoto);
  };

  const handlePhotoClick = (photo: Photo) => {
    setSelectedPhoto(photo);
    setIsModalOpen(true);
  };

  const toggleLang = () => {
    setLang(prev => prev === 'id' ? 'en' : 'id');
  };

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
    // Credential Check
    if (usernameInput === 'admin' && passwordInput === '@Hilo123') {
      setIsAdmin(true);
      setIsLoginModalOpen(false);
    } else {
      alert(t.wrongCreds);
    }
  };

  // Simulate adding a random photo from picsum
  const handleAddRandom = () => {
    if (!isAdmin) {
      alert(t.onlyAdmin);
      return;
    }
    const id = Math.floor(Math.random() * 1000) + 100;
    const newPhoto: Photo = {
      id: Date.now().toString(),
      url: `https://picsum.photos/id/${id}/800/800`,
      title: t.newWork,
      description: t.autoDesc,
      category: 'Poster',
      dateAdded: new Date().toISOString()
    };
    setPhotos([newPhoto, ...photos]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle file upload (Bulk)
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

  // Filter Logic
  const filteredPhotos = useMemo(() => {
    return photos.filter(photo => {
      const matchesSearch = photo.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            photo.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || photo.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [photos, searchQuery, selectedCategory]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  // Pagination Calculations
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

  return (
    <div className={`min-h-screen transition-colors duration-500 ${themeConfig.bgClass} ${themeConfig.textClass} ${themeConfig.fontClass}`}>
      
      {/* Header */}
      <header className={`sticky top-0 z-30 backdrop-blur-md bg-opacity-95 border-b-2 border-black bg-cartoon-bg`}>
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
          
          {/* Top Row: Logo & Actions */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-cartoon-accent border-2 border-black text-white`}>
                <Sparkles size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tighter">1000+ Aesthetic Prompt</h1>
                <p className="text-xs opacity-60 tracking-widest uppercase">{t.subtitle}</p>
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
                <>
                  <label className={`cursor-pointer flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-transform active:scale-95 ${themeConfig.buttonClass}`}>
                    <Upload size={16} />
                    <span className="hidden md:inline">{t.upload}</span>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleFileUpload} />
                  </label>
                  <button 
                    onClick={handleAddRandom}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-transform active:scale-95 ${themeConfig.buttonClass}`}
                  >
                    <Plus size={16} />
                    <span className="hidden md:inline">{t.generate}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Bottom Row: Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Search Bar & Generator Button */}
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
              <button 
                onClick={() => setIsGeneratorOpen(true)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold whitespace-nowrap bg-indigo-500 text-white border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-indigo-600 transition-transform active:scale-95`}
              >
                <Wand2 size={16} />
                <span className="hidden sm:inline">{t.imgGenerator}</span>
              </button>
            </div>

            {/* Categories */}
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
        
        {/* Statistics */}
        <div className="mb-8 flex flex-col items-center">
           <p className="text-sm opacity-60 mb-2">
             {t.showing} {filteredPhotos.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredPhotos.length)} {t.of} {filteredPhotos.length} {t.foto}
           </p>
           {searchQuery && (
             <p className="text-lg font-bold">{t.resultsFor} "{searchQuery}"</p>
           )}
        </div>

        {/* Gallery Grid */}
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
              {/* Image Container */}
              <div className="relative aspect-square overflow-hidden bg-gray-200">
                <img 
                  src={photo.url} 
                  alt={photo.title}
                  loading="lazy"
                  className={`
                    w-full h-full object-cover transition-transform duration-700 
                    group-hover:scale-110 border-b-2 border-black
                  `}
                />
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className={`px-4 py-2 backdrop-blur-sm flex items-center gap-2 bg-cartoon-accent text-white border-2 border-black font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}>
                    <ImageIcon size={16} /> {t.view}
                  </span>
                </div>
              </div>

              {/* Card Footer */}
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
        
        {/* Empty State */}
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

        {/* Pagination Controls */}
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

      <ImageGeneratorModal 
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        themeConfig={themeConfig}
        lang={lang}
      />
    </div>
  );
};

export default App;

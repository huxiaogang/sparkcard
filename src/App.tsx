/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  ChevronLeft, 
  Home, 
  Trash2, 
  Heart, 
  Search, 
  MoreHorizontal,
  RotateCcw,
  Edit2,
  Check,
  X,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Card, Category, ViewState } from './types.ts';

// --- Default Data ---
const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'English Words', color: '#6366f1' },
  { id: '2', name: 'Math Formulas', color: '#ec4899' },
  { id: '3', name: 'Chinese Literature', color: '#f59e0b' },
  { id: '4', name: 'Thoughts', color: '#10b981' },
];

export default function App() {
  // --- State ---
  const [cards, setCards] = useState<Card[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [view, setView] = useState<ViewState>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isStudyMode, setIsStudyMode] = useState(false);

  // --- Persistence ---
  useEffect(() => {
    const savedCards = localStorage.getItem('spark_cards');
    const savedCats = localStorage.getItem('spark_categories');
    if (savedCards) setCards(JSON.parse(savedCards));
    // We only load categories if they've been custom modified, 
    // otherwise we use defaults to ensure the prompt request is applied
  }, []);

  useEffect(() => {
    localStorage.setItem('spark_cards', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem('spark_categories', JSON.stringify(categories));
  }, [categories]);

  // --- Logic ---
  const filteredCards = useMemo(() => {
    let result = cards;
    // If and ONLY if we are in list view and no category is selected, or special case:
    // We'll use a new logic: if we are in "Favorites Mode"
    if (view === 'list') {
      if (selectedCategoryId) {
        result = result.filter(c => c.categoryId === selectedCategoryId);
      } else {
        // This is the "Reading" button case from the bottom nav
        result = result.filter(c => c.isFavorite);
      }
    }
    
    if (searchQuery) {
      result = result.filter(c => 
        c.front.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.back.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return result;
  }, [cards, selectedCategoryId, searchQuery, view]);

  const addCard = (front: string, back: string, catId: string) => {
    const newCard: Card = {
      id: Date.now().toString(),
      front,
      back,
      categoryId: catId,
      isFavorite: false,
      createdAt: Date.now(),
    };
    setCards([newCard, ...cards]);
    setView('list');
  };

  const updateCard = (updated: Card) => {
    setCards(cards.map(c => c.id === updated.id ? updated : c));
    setEditingCard(null);
    setView('list');
  };

  const deleteCard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  const toggleFavorite = (id: string) => {
    setCards(cards.map(c => c.id === id ? { ...c, isFavorite: !c.isFavorite } : c));
  };

  // --- Render Components ---

  const Header = ({ title, showBack = false }: { title: string, showBack?: boolean }) => (
    <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={() => {
            if (view === 'study') setView('list');
            else setView('home');
          }} className="p-2 -ml-2 rounded-full hover:bg-slate-100 active:scale-95 transition-transform">
            <ChevronLeft size={24} className="text-slate-600" />
          </button>
        )}
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h1>
      </div>
    </div>
  );

  const CardContent = ({ text, categoryId }: { text: string, categoryId: string }) => {
    const isMath = categoryId === '2';
    if (isMath) {
      return (
        <div className="markdown-body w-full text-center overflow-auto max-h-full">
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
          >
            {text}
          </ReactMarkdown>
        </div>
      );
    }
    return <p className="text-center w-full">{text}</p>;
  };

  const FlipCardComponent = ({ card, onDelete, onEdit }: { card: Card, onDelete: (id: string) => void, onEdit: (c: Card) => void }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    
    return (
      <div className="relative group w-full h-48 perspective-1000 my-2">
        <motion.div
          className="w-full h-full relative preserve-3d cursor-pointer"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-xs font-medium px-2 py-1 bg-slate-50 text-slate-400 rounded-md">Front</span>
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => toggleFavorite(card.id)} className={`p-1.5 rounded-full ${card.isFavorite ? 'text-rose-500' : 'text-slate-300'}`}>
                  <Heart size={18} fill={card.isFavorite ? "currentColor" : "none"} />
                </button>
                <button onClick={() => onEdit(card)} className="p-1.5 rounded-full text-slate-300 hover:text-slate-600">
                  <Edit2 size={18} />
                </button>
                <button onClick={() => onDelete(card.id)} className="p-1.5 rounded-full text-slate-300 hover:text-rose-500">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              <div className="text-2xl font-bold text-slate-700 w-full flex justify-center">
                <CardContent text={card.front} categoryId={card.categoryId} />
              </div>
            </div>
          </div>

          {/* Back */}
          <div 
            className="absolute inset-0 w-full h-full backface-hidden bg-emerald-50 rounded-2xl shadow-sm border border-emerald-100 p-6 flex flex-col justify-between rotate-y-180"
          >
             <div className="flex justify-between items-start">
              <span className="text-xs font-medium px-2 py-1 bg-emerald-100/50 text-emerald-600 rounded-md">Back</span>
            </div>
            <div className="flex-1 flex items-center justify-center overflow-hidden">
              <div className="text-xl text-emerald-800 leading-relaxed w-full flex justify-center">
                <CardContent text={card.back} categoryId={card.categoryId} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

  // --- Views ---

  const randomCard = useMemo(() => {
    if (cards.length === 0) return null;
    return cards[Math.floor(Math.random() * cards.length)];
  }, [cards.length]);

  const [isHomeCardFlipped, setIsHomeCardFlipped] = useState(false);

  const HomeView = () => (
    <div className="flex flex-col gap-6 p-6 pb-24">
      <div className="bg-emerald-600 rounded-3xl p-5 text-white shadow-lg shadow-emerald-200">
        <h2 className="text-2xl font-bold">Hello, Explorer</h2>
        <div className="mt-5 h-36 relative perspective-1000">
          {randomCard ? (
            <React.Fragment>
              <div className="absolute -top-2 -left-1 z-10 bg-white text-emerald-600 text-[8px] font-black px-2.5 py-0.5 rounded-full shadow-md tracking-[0.15em] border border-emerald-50">
                FOR TODAY
              </div>
              <motion.div 
                className="w-full h-full relative preserve-3d cursor-pointer"
                animate={{ rotateY: isHomeCardFlipped ? 180 : 0 }}
                onClick={() => setIsHomeCardFlipped(!isHomeCardFlipped)}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
              >
                {/* Front */}
                <div className="absolute inset-0 bg-white/20 backdrop-blur-xl rounded-[1.5rem] p-5 flex items-center justify-center backface-hidden overflow-hidden border border-white/20">
                   <div className="text-2xl font-bold text-white text-center leading-tight line-clamp-3">
                     <CardContent text={randomCard.front} categoryId={randomCard.categoryId} />
                   </div>
                </div>
                {/* Back */}
                <div className="absolute inset-0 bg-emerald-400 rounded-[1.5rem] p-5 flex items-center justify-center backface-hidden rotate-y-180 overflow-hidden shadow-inner border border-emerald-300">
                   <div className="text-base font-medium text-emerald-950 text-center leading-relaxed italic line-clamp-4">
                     <CardContent text={randomCard.back} categoryId={randomCard.categoryId} />
                   </div>
                </div>
              </motion.div>
            </React.Fragment>
          ) : (
            <div className="w-full h-full bg-white/10 backdrop-blur-md rounded-[1.5rem] flex flex-col items-center justify-center opacity-40 border border-white/10">
              <BookOpen size={24} className="mb-2 text-white" />
              <p className="text-xs font-bold text-white tracking-widest">Nothing Here</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">Categories</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {categories.map(cat => (
            <motion.button
              whileTap={{ scale: 0.98 }}
              key={cat.id}
              onClick={() => {
                setSelectedCategoryId(cat.id);
                setView('list');
              }}
              className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-3 text-left transition-all hover:border-emerald-200"
            >
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
              >
                <BookOpen size={20} />
              </div>
              <div>
                <p className="font-bold text-slate-800 leading-tight">{cat.name}</p>
                <p className="text-xs text-slate-400 mt-1">{cards.filter(c => c.categoryId === cat.id).length} cards</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {cards.filter(c => c.isFavorite).length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4">Favorites</h3>
          <div className="flex flex-col gap-3">
             {cards.filter(c => c.isFavorite).slice(0, 3).map(card => (
               <div key={card.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                 <p className="font-medium text-slate-700 truncate pr-4">{card.front}</p>
                 <Heart size={16} fill="#f43f5e" className="text-rose-500 shrink-0" />
               </div>
             ))}
             {cards.filter(c => c.isFavorite).length > 3 && (
               <button className="text-center text-sm text-slate-400 py-2">View all favorites</button>
             )}
          </div>
        </div>
      )}
    </div>
  );

  const ListView = () => {
    const category = categories.find(c => c.id === selectedCategoryId);
    
    return (
      <div className="flex flex-col gap-4 p-6 pb-24 min-h-screen">
        <div className="flex items-center gap-4 mb-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
            <input 
              type="text" 
              placeholder="Search cards..."
              className="w-full bg-white pl-10 pr-4 py-3 rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsStudyMode(true)}
            className="p-3 bg-emerald-600 text-white rounded-2xl shadow-lg border border-emerald-500 active:scale-95 transition-transform"
          >
            <BookOpen size={20} />
          </button>
        </div>

        {filteredCards.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center opacity-40 py-20 grayscale">
            <RotateCcw size={48} className="mb-4" />
            <p>Nothing Here</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredCards.map(card => (
              <FlipCardComponent 
                key={card.id} 
                card={card} 
                onDelete={deleteCard}
                onEdit={(c) => {
                  setEditingCard(c);
                  setView('edit');
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const EditorView = ({ isEdit = false }: { isEdit?: boolean }) => {
    const [front, setFront] = useState(editingCard?.front || '');
    const [back, setBack] = useState(editingCard?.back || '');
    const [catId, setCatId] = useState(editingCard?.categoryId || selectedCategoryId || categories[0].id);

    const handleSave = () => {
      if (!front || !back) return;
      if (isEdit && editingCard) {
        updateCard({ ...editingCard, front, back, categoryId: catId });
      } else {
        addCard(front, back, catId);
      }
    };

    return (
      <div className="flex flex-col h-full bg-white p-6 gap-6">
        <div className="flex-1 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 ml-1">Front (Content/Title)</label>
            <textarea 
              autoFocus
              className="w-full h-32 p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-emerald-100 text-lg font-medium resize-none"
              placeholder="e.g. Apple"
              value={front}
              onChange={(e) => setFront(e.target.value)}
            />
          </div>
          <div className="space-y-2">
          <label className="text-sm font-bold text-slate-400 ml-1">Back (Definition/Explanation)</label>
            <textarea 
              className="w-full h-48 p-4 rounded-2xl bg-emerald-50/30 border-none focus:ring-2 focus:ring-emerald-100 text-lg resize-none text-emerald-800"
              placeholder="e.g. A round fruit."
              value={back}
              onChange={(e) => setBack(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 ml-1">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCatId(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    catId === cat.id 
                      ? 'bg-slate-800 text-white shadow-md' 
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <button 
            onClick={() => setView('list')}
            className="flex-1 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl active:scale-95 transition-transform"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={!front || !back}
            className="flex-[2] py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-100 disabled:opacity-50 active:scale-95 transition-transform flex items-center justify-center gap-2"
          >
            <Check size={20} />
            Save Card
          </button>
        </div>
      </div>
    );
  };

  const StudyModeView = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const studyCards = filteredCards;
    const card = studyCards[currentIndex];

    if (!card) return null;

    return (
      <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col p-6 overflow-hidden">
        <div className="flex items-center justify-between text-white/50 mb-8">
          <button onClick={() => setIsStudyMode(false)} className="p-2 hover:text-white">
            <X size={24} />
          </button>
          <div className="text-sm font-bold tracking-widest">
            {currentIndex + 1} / {studyCards.length}
          </div>
          <div className="w-10" />
        </div>

        <div className="flex-1 flex items-center justify-center">
           <FlipCardComponent 
            key={card.id} 
            card={card} 
            onDelete={() => {}} 
            onEdit={() => {}} 
          />
        </div>

        <div className="flex items-center gap-4 mt-8 pb-10">
          <button 
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(currentIndex - 1)}
            className="flex-1 py-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold disabled:opacity-20 active:scale-95 transition-transform"
          >
            Previous
          </button>
          <button 
            onClick={() => {
              if (currentIndex < studyCards.length - 1) {
                setCurrentIndex(currentIndex + 1);
              } else {
                setIsStudyMode(false);
              }
            }}
            className="flex-1 py-5 bg-emerald-600 rounded-2xl text-white font-bold shadow-2xl shadow-emerald-900 active:scale-95 transition-transform"
          >
            {currentIndex === studyCards.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-md mx-auto h-screen flex flex-col bg-slate-50 overflow-hidden text-slate-800">
      <Header 
        title={
          view === 'home' 
            ? 'SparkCard' 
            : view === 'list' 
              ? (selectedCategoryId ? categories.find(c => c.id === selectedCategoryId)?.name || 'Cards' : 'Favorites')
              : (view === 'edit' ? 'Edit Card' : 'Add Card')
        } 
        showBack={view !== 'home'}
      />
      
      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={view + (selectedCategoryId || '')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {view === 'home' && <HomeView />}
            {view === 'list' && <ListView />}
            {(view === 'add' || view === 'edit') && <EditorView isEdit={view === 'edit'} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      {view !== 'add' && view !== 'edit' && (
        <div className="flex items-center justify-around px-8 py-4 bg-white border-t border-slate-100 safe-bottom">
          <button 
            onClick={() => setView('home')}
            className={`p-2 transition-colors ${view === 'home' ? 'text-emerald-600' : 'text-slate-300'}`}
          >
            <Home size={26} />
          </button>
          <button 
            onClick={() => setView('add')}
            className="w-14 h-14 -mt-10 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xl shadow-emerald-200 active:scale-90 transition-transform ring-4 ring-slate-50"
          >
            <Plus size={28} strokeWidth={3} />
          </button>
          <button 
            onClick={() => {
              setSelectedCategoryId(null);
              setView('list');
            }}
            className={`p-2 transition-colors ${view === 'list' ? 'text-emerald-600' : 'text-slate-300'}`}
          >
            <BookOpen size={26} />
          </button>
        </div>
      )}

      {/* Overlays */}
      <AnimatePresence>
        {isStudyMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <StudyModeView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

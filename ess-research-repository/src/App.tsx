/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SidebarFilters from './components/SidebarFilters';
import PaperCard from './components/PaperCard';
import AiAssistant from './components/AiAssistant';
import AddPaperModal from './components/AddPaperModal';
import PmcFullReader from './components/PmcFullReader';
import { Paper, FilterOptions } from './types';
import { BookOpen, Search, Award, Sparkles, PlusCircle, LayoutGrid, RotateCcw, HelpCircle, Info, X, Shield, ShieldCheck } from 'lucide-react';
import { INITIAL_PAPERS } from './data/papers';

export default function App() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stagedPapers, setStagedPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Custom modal for viewing the full text of a paper
  const [activeFullPaper, setActiveFullPaper] = useState<Paper | null>(null);

  // Administrative exclusivity state
  const [isAdmin, setIsAdmin] = useState<boolean>(true); // Admin is enabled by default to allow ease of verification, but togglable

  // Filters State matching exact academic attributes
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    categories: [],
    yearMin: 2020,
    yearMax: 2026,
    journal: '',
    authorType: 'all',
    researchType: '',
    sortBy: 'all',
    sortOrder: 'desc',
    campus: 'all'
  });

  // Load initial research publications database from Express API
  useEffect(() => {
    fetchPapers();
  }, []);

  const fetchPapers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/papers');
      if (response.ok) {
        const data = await response.json();
        setPapers(data);
      } else {
        // Fallback to local variables if server responds with errors
        setPapers(INITIAL_PAPERS);
      }
    } catch (err) {
      console.error("Failed to query Express API, falling back to bundled data:", err);
      setPapers(INITIAL_PAPERS);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaperAdded = async (newPaper: Paper) => {
    setPapers(prev => [newPaper, ...prev]);
    try {
      const response = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPaper)
      });
      if (response.ok) {
        const savedPaper = await response.json();
        setPapers(prev => prev.map(p => p.id === newPaper.id ? savedPaper : p));
      }
    } catch (err) {
      console.error("Failed to post newly created paper layout to server database:", err);
    }
  };

  const handleUpdatePaperDetail = async (updatedPaper: Paper) => {
    // 1. Update papers list state
    setPapers(prev => prev.map(p => p.id === updatedPaper.id ? updatedPaper : p));
    
    // 2. Update staged papers if currently staged for synthesis
    setStagedPapers(prev => prev.map(p => p.id === updatedPaper.id ? updatedPaper : p));
    
    // 3. Keep references active inside full page reader view
    setActiveFullPaper(updatedPaper);

    // 4. Update the server repository
    try {
      await fetch(`/api/papers/${updatedPaper.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPaper)
      });
    } catch (err) {
      console.error("Failed to sync clinical paper updates with server:", err);
    }
  };

  const handleToggleStageForSynthesis = (paperId: string) => {
    const targetPaper = papers.find(p => p.id === paperId);
    if (!targetPaper) return;

    setStagedPapers(prev => {
      const exists = prev.some(p => p.id === paperId);
      if (exists) {
        return prev.filter(p => p.id !== paperId);
      } else {
        return [...prev, targetPaper];
      }
    });
  };

  const handleRemoveStagedPaper = (id: string) => {
    setStagedPapers(prev => prev.filter(p => p.id !== id));
  };

  const handleSelectPaperForSummary = (paperId: string) => {
    const paper = papers.find(p => p.id === paperId);
    if (paper) {
      setSelectedPaper(paper);
    }
  };

  const handlePaperDeleted = async (paperId: string) => {
    try {
      setPapers(prev => prev.filter(p => p.id !== paperId));
      setStagedPapers(prev => prev.filter(p => p.id !== paperId));
      if (selectedPaper?.id === paperId) {
        setSelectedPaper(null);
      }
      // Async delete in Express backend
      await fetch(`/api/papers/${paperId}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearSelectedPaper = () => {
    setSelectedPaper(null);
  };

  // Extract unique categories (Disciplines) dynamically
  const uniqueCategories = Array.from(new Set(papers.map(p => p.category)));

  // Pure filtering & sort logic
  const filteredPapers = papers
    .filter(paper => {
      // Sort Option "All" forces all publications to show bypassing other filters
      if (filters.sortBy === 'all') {
        return true;
      }
      // 1. Keyword search (case insensitive matching Title, Abstract, authors, Keywords, DOI)
      if (filters.searchQuery.trim() !== '') {
        const q = filters.searchQuery.toLowerCase();
        const matchesTitle = paper.title.toLowerCase().includes(q);
        const matchesAbstract = paper.abstract.toLowerCase().includes(q);
        const matchesAuthors = paper.authors.some(a => a.toLowerCase().includes(q));
        const matchesKeywords = paper.keywords.some(k => k.toLowerCase().includes(q));
        const matchesDoi = paper.doi ? paper.doi.toLowerCase().includes(q) : false;
        
        if (!matchesTitle && !matchesAbstract && !matchesAuthors && !matchesKeywords && !matchesDoi) {
          return false;
        }
      }

      // 2. Discipline Track category filter
      if (filters.categories.length > 0) {
        if (!filters.categories.includes(paper.category)) {
          return false;
        }
      }

      // 3. Year scope min
      if (paper.year < filters.yearMin || paper.year > filters.yearMax) {
        return false;
      }

      // 4. Type of Authors (learners, employees) No more, no less
      if (filters.authorType && filters.authorType !== 'all') {
        if (paper.authorType !== filters.authorType) {
          return false;
        }
      }

      // Campus filter
      if (filters.campus && filters.campus !== 'all') {
        if (paper.campus !== filters.campus) {
          return false;
        }
      }

      // 5. Type of Research Filter
      if (filters.researchType && filters.researchType.trim() !== '') {
        const researchQ = filters.researchType.toLowerCase();
        if (!paper.researchType || !paper.researchType.toLowerCase().includes(researchQ)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      // Sort logic strictly corresponding to: Title, author, year, type of research, keyword, discipline, type of authors.
      let comparison = 0;
      
      if (filters.sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (filters.sortBy === 'author') {
        comparison = (a.authors[0] || '').localeCompare(b.authors[0] || '');
      } else if (filters.sortBy === 'year') {
        comparison = a.year - b.year; // oldest year first by default comparison
      } else if (filters.sortBy === 'researchType') {
        comparison = (a.researchType || '').localeCompare(b.researchType || '');
      } else if (filters.sortBy === 'keyword') {
        comparison = (a.keywords[0] || '').localeCompare(b.keywords[0] || '');
      } else if (filters.sortBy === 'discipline') {
        comparison = a.category.localeCompare(b.category);
      } else if (filters.sortBy === 'authorType') {
        comparison = (a.authorType || '').localeCompare(b.authorType || '');
      } else if (filters.sortBy === 'campus') {
        comparison = (a.campus || '').localeCompare(b.campus || '');
      }

      // Invert if descending
      return filters.sortOrder === 'asc' ? comparison : -comparison;
    });

  if (activeFullPaper) {
    return (
      <PmcFullReader
        paper={activeFullPaper}
        isAdmin={isAdmin}
        onBack={() => setActiveFullPaper(null)}
        onUpdatePaper={handleUpdatePaperDetail}
        isStagedForSynthesis={stagedPapers.some(p => p.id === activeFullPaper.id)}
        onToggleStage={handleToggleStageForSynthesis}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-900 leading-normal">
      
      {/* Header index counters */}
      <Header
        isAdmin={isAdmin}
        onToggleAdmin={(admin) => setIsAdmin(admin)}
      />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col">
        
        {/* Welcome and Admin Controls Banner with custom generated photo background */}
        <div 
          className="relative rounded-2xl overflow-hidden mb-8 min-h-[220px] md:min-h-[260px] shadow-sm flex flex-col justify-end p-6 md:p-8 bg-cover bg-center border border-slate-200"
          style={{ backgroundImage: `url('/src/assets/images/explore_ess_research_1780035701985.png')` }}
        >
          {/* Deep professional dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/55 to-black/35 z-0"></div>

          {/* Banner text & actions (Deposit restricted to Admin) */}
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6 w-full">
            <div className="text-white max-w-3xl">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1.5" style={{ fontFamily: 'Georgia, serif' }}>
                Explore ESS Research
              </h2>
              <p className="text-sm md:text-base text-stone-200/95 font-sans leading-relaxed">
                The official open-access repository of Elizabeth Seton School
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-stone-300">
                <span className="font-mono text-[9px] uppercase font-bold text-white bg-[#065d03] border border-emerald-500/20 px-2 py-0.5 rounded-md">
                  {isAdmin ? "🔒 ACTIVE ADMIN SESSION" : "📖 READER MODE ACTIVE"}
                </span>
                <span>•</span>
                <span>{isAdmin ? "You have write access to catalog records and the AI extractor." : "Access is restricted to public review tracks."}</span>
              </div>
            </div>

            {/* Deposit button option: ONLY visible when logged-in as admin */}
            {isAdmin && (
              <div className="flex-shrink-0 self-start md:self-end">
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-5 py-3 bg-[#065d03] hover:bg-[#054a02] text-white border border-[#054a02] rounded-xl text-xs font-bold font-mono tracking-wider uppercase shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer focus:ring-2 focus:ring-emerald-400"
                >
                  <PlusCircle className="w-4 h-4 animate-bounce" />
                  Deposit Research Document
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3-Column main screen workspace layout with customized pane widths */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Column A: Filters (Width 22%) */}
          <div className="w-full lg:w-[22%] flex-shrink-0">
            <SidebarFilters
              filters={filters}
              setFilters={setFilters}
              availableCategories={uniqueCategories}
            />
          </div>

          {/* Column B: Primary Papers Search list (Width 53%) */}
          <div className="w-full lg:w-[53%] flex-grow flex flex-col gap-4">
            
            {/* Search list Meta details and indicators */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">
                  {filteredPapers.length === papers.length
                    ? "Scholastic Catalog"
                    : "Filtered Workspace Papers"}
                </span>
                <span className="text-xs bg-brand-50 text-brand-800 font-mono px-2 py-0.5 rounded-full font-bold border border-brand-100">
                  {filteredPapers.length} of {papers.length}
                </span>
              </div>
              
              <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                Ordering: <b className="text-brand-700 uppercase tracking-widest">{filters.sortBy === 'authorType' ? 'author group' : filters.sortBy === 'researchType' ? 'research type' : filters.sortBy}</b>
              </div>
            </div>

            {/* List area */}
            {isLoading ? (
              <div className="py-20 bg-white border border-slate-250 rounded-2xl flex flex-col items-center justify-center gap-3 shadow-xs">
                <div className="w-8 h-8 border-2 border-brand-500/20 border-t-brand-600 rounded-full animate-spin"></div>
                <p className="text-xs text-slate-400 font-mono">Syncing school research index...</p>
              </div>
            ) : filteredPapers.length > 0 ? (
              <div className="flex flex-col gap-5 animate-fade-in">
                {filteredPapers.map(paper => (
                  <PaperCard
                    key={paper.id}
                    paper={paper}
                    isStagedForSynthesis={stagedPapers.some(p => p.id === paper.id)}
                    onToggleStage={handleToggleStageForSynthesis}
                    onSelectForSummary={handleSelectPaperForSummary}
                    onReadFullPaper={(p) => setActiveFullPaper(p)}
                    onDelete={isAdmin ? handlePaperDeleted : undefined}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center gap-4 text-slate-400 shadow-xs">
                <Search className="w-12 h-12 text-slate-350 stroke-1" id="search-not-found-icon" />
                <div>
                  <h4 className="font-display font-semibold text-slate-700 text-sm">No Publications Match Filters</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                    Try adjusting your criteria, switching the author category, or clearing the filter settings.
                  </p>
                </div>
                <button
                  onClick={() => setFilters({
                    searchQuery: '',
                    categories: [],
                    yearMin: 2020,
                    yearMax: 2026,
                    journal: '',
                    authorType: 'all',
                    researchType: '',
                    sortBy: 'all',
                    sortOrder: 'desc',
                    campus: 'all'
                  })}
                  className="px-4 py-2 border border-brand-200 text-brand-800 bg-brand-50/50 hover:bg-brand-50 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
                </button>
              </div>
            )}

          </div>

          {/* Column C: AI Research assistant Pane (Width 25%) */}
          <div className="w-full lg:w-[25%] flex-shrink-0 h-full">
            <AiAssistant
              selectedPaper={selectedPaper}
              stagedPapers={stagedPapers}
              onClearSelectedPaper={handleClearSelectedPaper}
              onRemoveStagedPaper={handleRemoveStagedPaper}
            />
          </div>

        </div>

      </main>

      {/* Footer credits and guidelines bar */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-16 text-center text-xs text-slate-400 font-sans">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center">
          <p className="leading-relaxed">
            &copy; 2026 ESS Research Repository.
          </p>
        </div>
      </footer>

      {/* Upload Paper Modal (Exclusive to administrators) */}
      {isAddModalOpen && isAdmin && (
        <AddPaperModal
          onClose={() => setIsAddModalOpen(false)}
          onPaperAdded={handlePaperAdded}
          availableCategories={uniqueCategories}
        />
      )}

    </div>
  );
}

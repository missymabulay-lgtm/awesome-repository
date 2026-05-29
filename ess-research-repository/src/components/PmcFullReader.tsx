/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeft, Edit3, Save, Check, FileText, Clipboard, Bookmark, ShieldAlert, Award, Hash, ListRestart, HelpCircle, Download, Printer, ZoomIn, ZoomOut, Maximize2, ExternalLink } from 'lucide-react';
import { Paper } from '../types';
import { ElizabethSetonSchoolLogo } from './Header';

// Converts author arrays to standard APA 7th citation name format (e.g., "Doe, J. & Watson, M. J.")
export const formatApa7Authors = (authors: string[]): string => {
  if (!authors || authors.length === 0) return 'Unknown Author';
  
  const formatted = authors.map(author => {
    const cleanAuthor = author.trim();
    // Safe-check if the name is already processed or contains institutional names/co-authors indicators
    if (cleanAuthor.toLowerCase().includes('school') || cleanAuthor.includes(',') || cleanAuthor.includes('.')) {
      return cleanAuthor;
    }
    const parts = cleanAuthor.split(/\s+/);
    if (parts.length > 1) {
      const lastName = parts[parts.length - 1];
      const initials = parts.slice(0, -1)
        .map(p => {
          const char = p.trim().charAt(0);
          return char ? char.toUpperCase() + '.' : '';
        })
        .filter(Boolean)
        .join(' ');
      return initials ? `${lastName}, ${initials}` : lastName;
    }
    return cleanAuthor;
  });

  if (formatted.length === 1) {
    return formatted[0];
  }
  if (formatted.length === 2) {
    return `${formatted[0]} & ${formatted[1]}`;
  }
  return `${formatted.slice(0, -1).join(', ')}, & ${formatted[formatted.length - 1]}`;
};

// Formats research title into APA 7th style (sentence case, with proper nouns and colon handling)
export const formatApa7Title = (title: string): string => {
  if (!title) return '';
  
  const exactReplacements: Record<string, string> = {
    'crispr': 'CRISPR',
    'crispr-cas9': 'CRISPR-Cas9',
    'crispr-cascatalyst': 'CRISPR-CasCatalyst',
    'cas9': 'Cas9',
    'aav': 'AAV',
    'aav-myo9': 'AAV-Myo9',
    'myo9': 'Myo9',
    'pcsk9': 'PCSK9',
    'pcr': 'PCR',
    'astf-net': 'ASTF-Net',
    'gru': 'GRU',
    'mapp': 'MAPP',
    'drl': 'DRL',
    'fmri': 'fMRI',
    'mri': 'MRI',
    'siv': 'SiV',
    'sq-limit': 'SQ-Limit',
    'cbam': 'CBAM',
    'dsge': 'DSGE',
    'elizabeth': 'Elizabeth',
    'seton': 'Seton',
    'school': 'School',
    'ess': 'ESS',
    'philippines': 'Philippines',
    'manila': 'Manila',
    'union': 'Union',
    'european': 'European'
  };

  const words = title.split(/(\s+|-|:)/);
  let isFirstWord = true;
  let capitalizeNext = false;

  const processedWords = words.map((word) => {
    if (/^[\s-:]+$/.test(word)) {
      if (word.includes(':')) {
        capitalizeNext = true;
      }
      return word;
    }
    
    const leadingPunct = word.match(/^[^\w]*/)?.[0] || '';
    const trailingPunct = word.match(/[^\w]*$/)?.[0] || '';
    const cleanWord = word.slice(leadingPunct.length, word.length - trailingPunct.length);
    const lowerClean = cleanWord.toLowerCase();

    let processedClean = lowerClean;
    
    if (exactReplacements[lowerClean]) {
      processedClean = exactReplacements[lowerClean];
    } else if (isFirstWord || capitalizeNext) {
      processedClean = cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
      capitalizeNext = false;
    } else {
      processedClean = lowerClean;
    }

    if (cleanWord.length > 0) {
      isFirstWord = false;
    }

    return leadingPunct + processedClean + trailingPunct;
  });

  return processedWords.join('');
};

export const getDepartmentName = (paper: Paper): string => {
  if (paper.authorType === 'Learners') {
    return 'Senior High School Research Department';
  }
  return 'Research and Development Department';
};

interface PmcFullReaderProps {
  paper: Paper;
  isAdmin: boolean;
  onBack: () => void;
  onUpdatePaper: (updatedPaper: Paper) => void;
  isStagedForSynthesis: boolean;
  onToggleStage: (paperId: string) => void;
}

export default function PmcFullReader({
  paper,
  isAdmin,
  onBack,
  onUpdatePaper,
  isStagedForSynthesis,
  onToggleStage
}: PmcFullReaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Edit states
  const [editTitle, setEditTitle] = useState(paper.title);
  const [editAuthors, setEditAuthors] = useState(paper.authors.join(', '));
  const [editJournal, setEditJournal] = useState(paper.journal);
  const [editYear, setEditYear] = useState(paper.year);
  const [editCategory, setEditCategory] = useState(paper.category);
  const [editDoi, setEditDoi] = useState(paper.doi || '');
  const [editAuthorType, setEditAuthorType] = useState<"Learners" | "Employees">(paper.authorType);
  const [editResearchType, setEditResearchType] = useState(paper.researchType || '');
  const [editKeywords, setEditKeywords] = useState(paper.keywords.join(', '));
  const [editAbstract, setEditAbstract] = useState(paper.abstract);
  const [editFullText, setEditFullText] = useState(paper.fullText || '');

  const copyDoiToClipboard = () => {
    if (!paper.doi) return;
    navigator.clipboard.writeText(paper.doi);
    setCopiedDoi(true);
    setTimeout(() => setCopiedDoi(false), 2000);
  };

  const handleSave = async () => {
    const updated: Paper = {
      ...paper,
      title: editTitle.trim() || 'Untitled',
      authors: editAuthors.split(',').map(a => a.trim()).filter(Boolean),
      journal: editJournal.trim() || 'Internal Publication',
      year: Number(editYear) || 2026,
      category: editCategory.trim() || 'General',
      doi: editDoi.trim() || undefined,
      authorType: editAuthorType,
      researchType: editResearchType.trim() || 'Scholastic Study',
      keywords: editKeywords.split(',').map(k => k.trim()).filter(Boolean),
      abstract: editAbstract.trim(),
      fullText: editFullText.trim()
    };

    onUpdatePaper(updated);
    setIsEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadMetadata = () => {
    const text = `Title: ${paper.title}
Authors: ${paper.authors.join(', ')}
Journal: ${paper.journal}
Year: ${paper.year}
Discipline: ${paper.category}
Scholar Classification: ${paper.authorType}
Type of Research: ${paper.researchType}
DOI: ${paper.doi || 'No registered DOI'}
Abstract: ${paper.abstract}
Full Document Body:
${paper.fullText || 'No unabridged body text uploaded.'}`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ESS-Document-PMC-${paper.id.split('-').pop()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#fafaf7] flex flex-col font-sans text-slate-800">
      
      {/* PDF Viewer Header Toolbar */}
      <div className="bg-slate-100 border-b border-slate-250 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-50 shadow-xs">
        
        {/* Left Side: Back & File Name */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-semibold cursor-pointer transition-colors border border-slate-300 shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Exit Reader
          </button>
          <div className="h-6 w-px bg-slate-300 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#065d03]" />
            <span className="text-xs font-mono font-medium text-slate-650 max-w-[280px] truncate" title={paper.title}>
              ESS_PMC_{paper.id.split('-').pop()}.pdf
            </span>
          </div>
        </div>

        {/* Center: PDF Zoom controls */}
        <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-lg border border-slate-250 shadow-2xs">
          <button
            onClick={() => setZoomLevel(prev => Math.max(70, prev - 10))}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-700 select-none px-1">
            {zoomLevel}%
          </span>
          <button
            onClick={() => setZoomLevel(prev => Math.min(150, prev + 10))}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Side: Printing, downloading and PDF Actions */}
        <div className="flex items-center gap-2">
          
          {/* Lit Review fast toggler */}
          <button
            onClick={() => onToggleStage(paper.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isStagedForSynthesis
                ? 'bg-[#065d03] text-white border border-[#054a02]'
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-2xs'
            }`}
            title="Stage this paper as active metadata inside the local AI Literature synthesizer"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isStagedForSynthesis ? 'fill-current text-white' : 'text-slate-400'}`} />
            <span className="hidden md:inline">{isStagedForSynthesis ? 'Staged' : 'Stage Paper'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="p-1.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer border border-slate-300 shadow-2xs"
            title="Print PDF Document Page"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={handleDownloadMetadata}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-605 hover:text-slate-900 rounded-lg text-xs font-semibold cursor-pointer transition-colors border border-slate-300 shadow-2xs"
            title="Download Document Metadata File"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Download Document</span>
          </button>

        </div>

      </div>

      {/* Main split-screen preview and text adjustment arena */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6 overflow-hidden">
        
        {/* Left Interactive Page Workspace Viewer (Simulated A4 PDF Paper Plate) */}
        <div className="flex-1 overflow-y-auto flex justify-center pb-12">
          
          <div 
            style={{ width: `${zoomLevel}%`, maxWidth: '100%', transition: 'all 0.2s' }}
            className="bg-white text-slate-900 border border-slate-300 shadow-2xl rounded-xs relative p-8 sm:p-12 md:p-16 min-h-[1414px] flex flex-col"
          >
            
            {/* Stamp / Official PDF Running Header */}
            <div className="border-b border-stone-200 pb-3 mb-8 flex items-center justify-between text-[11px] font-sans text-stone-400 select-none">
              <div className="flex items-center gap-2">
                <ElizabethSetonSchoolLogo className="w-8 h-8 opacity-90" />
                <span className="font-bold tracking-wider text-[#065d03]">ELIZABETH SETON SCHOOL</span>
              </div>
              <div className="text-right font-mono">
                PMC DATABASE ID: PMC-{paper.id.split('-').pop()}
              </div>
            </div>

            {/* Admin Privilege Inline Metadata Editor inside full page */}
            {isAdmin && (
              <div className="mb-8 p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans text-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-emerald-800 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-emerald-900">Administrative Access Granted</span>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-sans">You can edit the official metadata tracks, authors, abstracts and texts below.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    isEditing
                      ? 'bg-rose-700 text-white hover:bg-rose-800'
                      : 'bg-white hover:bg-slate-100 text-[#065d03] border border-[#065d03] font-bold'
                  }`}
                >
                  {isEditing ? (
                    <>
                      <ListRestart className="w-3.5 h-3.5" /> Skip Edits
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-3.5 h-3.5" /> Edit Official Content
                    </>
                  )}
                </button>
              </div>
            )}

            {isEditing ? (
              /* ================== CLINICAL METADATA EDITOR VIEW ================== */
              <div className="space-y-5 animate-fade-in font-sans text-xs">
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-[#065d03] mb-4">Official Document Catalog Editor</h3>
                  
                  <div className="space-y-4">
                    
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">Article Title *</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] focus:ring-1 focus:ring-brand-100 rounded-lg px-3 py-2 text-sm font-semibold font-serif text-slate-900"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">Authors (Comma separated) *</label>
                      <input
                        type="text"
                        value={editAuthors}
                        onChange={(e) => setEditAuthors(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] focus:ring-1 focus:ring-brand-100 rounded-lg px-3 py-1.5 text-xs text-slate-800"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-slate-700 uppercase tracking-wide">Journal *</label>
                        <input
                          type="text"
                          value={editJournal}
                          onChange={(e) => setEditJournal(e.target.value)}
                          className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs italic"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-slate-700 uppercase tracking-wide">Year *</label>
                        <input
                          type="number"
                          value={editYear}
                          onChange={(e) => setEditYear(Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-slate-700 uppercase tracking-wide">Category Discipline *</label>
                        <input
                          type="text"
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs font-semibold"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-slate-700 uppercase tracking-wide">Scholar Class *</label>
                        <select
                          value={editAuthorType}
                          onChange={(e) => setEditAuthorType(e.target.value as any)}
                          className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs"
                        >
                          <option value="Learners">Learners (Students & Trainees)</option>
                          <option value="Employees">Employees (Faculty & Staff)</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-bold text-slate-700 uppercase tracking-wide">Research Type *</label>
                        <input
                          type="text"
                          value={editResearchType}
                          onChange={(e) => setEditResearchType(e.target.value)}
                          className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">DOI Ref Code</label>
                      <input
                        type="text"
                        value={editDoi}
                        onChange={(e) => setEditDoi(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs font-mono"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">Keywords (Comma separated)</label>
                      <input
                        type="text"
                        value={editKeywords}
                        onChange={(e) => setEditKeywords(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">Abstract Statement *</label>
                      <textarea
                        value={editAbstract}
                        onChange={(e) => setEditAbstract(e.target.value)}
                        rows={5}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg p-3 text-xs font-serif leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700 uppercase tracking-wide">Scientific Full Paper Body Text</label>
                      <textarea
                        value={editFullText}
                        onChange={(e) => setEditFullText(e.target.value)}
                        rows={14}
                        className="w-full bg-white border border-slate-300 focus:border-[#065d03] rounded-lg p-3 text-xs font-serif leading-relaxed"
                        placeholder="Paste full paper content here."
                      />
                    </div>

                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-slate-250 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-semibold"
                  >
                    Discard Edits
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-5 py-2 bg-[#065d03] hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save PDF metadata
                  </button>
                </div>
              </div>
            ) : (
              /* ================== ACTUAL DOCUMENT BODY PAGE RENDER ================== */
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  
                  {/* Journal Header line */}
                  <div className="border-b border-stone-100 pb-2 mb-6 text-xs text-stone-400 font-sans flex justify-between select-none">
                    <span>{paper.journal}. {paper.year}; Area: {paper.category}</span>
                    <span>DOI: {paper.doi || '10.5555/doi'}</span>
                  </div>

                  {/* Title of Paper */}
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 leading-tight mb-4 tracking-tight">
                    {paper.title}
                  </h1>

                  {/* Authors list block with superscripts */}
                  <div className="text-[#065d03] font-semibold text-xs sm:text-sm font-sans flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                    {paper.authors.map((author, index) => (
                      <span key={author} className="group hover:underline">
                        {author}<sup>{index + 1}</sup>
                        {index < paper.authors.length - 1 && <span className="text-slate-400 font-normal">,</span>}
                      </span>
                    ))}
                  </div>

                  {/* Corporate Department affiliation info */}
                  <div className="text-[10.5px] text-slate-500 font-sans leading-relaxed bg-slate-50 border-l-2 border-[#065d03] p-3 rounded-r-md mb-8">
                    {paper.authors.map((author, index) => (
                      <div key={author}>
                        <sup>{index + 1}</sup> Elizabeth Seton School, Academic Department. Status: <span className="font-bold text-[#065d03]">{paper.authorType} Author Group</span> • Document Access Status: Classified PMC Stable Index.
                      </div>
                    ))}
                  </div>

                  {/* Abstract box block */}
                  <div className="bg-stone-50/70 border border-stone-200 p-6 rounded-lg mb-8 outline-offset-1">
                    <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#065d03] mb-2.5 border-b border-stone-250 pb-1 flex items-center gap-1.5">
                      <Award className="w-4.5 h-4.5" />
                      Abstract Summary Statement
                    </h3>
                    <p className="text-sm text-stone-800 font-serif leading-relaxed whitespace-pre-line text-justify">
                      {paper.abstract}
                    </p>
                    
                    {paper.keywords && paper.keywords.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-1.5 text-[11px] font-sans">
                        <span className="font-semibold text-stone-500 mr-1.5">Keywords:</span>
                        {paper.keywords.map(kw => (
                          <span key={kw} className="bg-white border border-slate-200 text-slate-600 font-mono px-2 py-0.5 rounded-sm">
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* PDF Unabridged full sheet text body */}
                  <div className="font-serif text-[14.5px] text-stone-850 leading-loose space-y-6 text-justify">
                    {paper.fullText ? (
                      <div className="whitespace-pre-wrap">
                        {paper.fullText.includes('Introduction') || paper.fullText.includes('Methodology') ? (
                          paper.fullText
                        ) : (
                          <div className="space-y-6">
                            
                            <div className="space-y-2">
                              <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 mt-6 select-none">
                                I. BACKGROUND & REVIEW FRAMEWORK
                              </h3>
                              <p className="text-stone-850">
                                This scholarly publication compiles academic findings finalized under the ESS {paper.category} workflow. Detailed observations verify progress parameters. Here we trace background literature corresponding to "{paper.researchType || 'academic evaluation'}" guidelines.
                              </p>
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 mt-6 select-none">
                                II. COHORT CLASSIFICATION & STRUCTURE
                              </h3>
                              <p className="text-stone-850">
                                Analysis files are categorized as {paper.researchType || 'independent study'}. Authors evaluated coordinates according to standard Elizabeth Seton requirements. This submission qualifies for private catalog deployment under the {paper.authorType} cohort system index.
                              </p>
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 mt-6 select-none">
                                III. EXPERIMENTAL TEXT BODY DATA
                              </h3>
                              <div className="bg-stone-50/50 p-5 rounded-lg border border-stone-150 italic font-serif text-[13.5px] text-[#033d01] leading-relaxed shadow-inner">
                                {paper.fullText}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 mt-6 select-none">
                                IV. CONCLUSIONS & INTERPRETATIVE CRITERIA
                              </h3>
                              <p className="text-stone-850">
                                Statistical models and records support significant analytical values. These outputs remain active inside the index repository database, ready to be synthesized with related papers.
                              </p>
                            </div>

                          </div>
                        )}
                      </div>
                    ) : (
                      /* Fallback PDF detailed content structure */
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 select-none">
                            I. INTRODUCTION & OBJECTIVES
                          </h3>
                          <p className="text-stone-850">
                            Primary records and database entries establish deep academic value for researchers looking into {paper.category}. The guidelines set by the Elizabeth Seton School Board of Education confirm parameters outlined in peer reviewed contexts.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-base font-sans font-bold text-slate-900 border-b border-stone-150 pb-1 select-none">
                            II. METHODOLOGICAL OVERVIEW
                          </h3>
                          <p className="text-stone-850">
                            Our team analyzed raw file metadata using local processors to parse and categorize research elements cleanly into indices. These conform fully to standard {paper.researchType || 'scholastic investigate'} parameters.
                          </p>
                        </div>

                        <div className="pt-8 border-t border-slate-100 select-none">
                          <div className="bg-emerald-50 border border-emerald-150 p-4 rounded-lg italic text-[11px] text-emerald-800 font-sans leading-relaxed">
                            Official Warning: This document is archived for private institutional usage. For requests regarding physically certified copies or external digital citations, please verify credentials in Authorized Administrative View.
                          </div>
                        </div>

                      </div>
                    )}
                  </div>

                </div>

                {/* Simulated PDF Footer running line */}
                <div className="border-t border-stone-200 mt-16 pt-3 text-center text-[10px] text-stone-400 select-none flex justify-between font-sans">
                  <span>Elizabeth Seton School Archives Repository • {paper.year}</span>
                  <span>PMC Registry Reference • Page 1 of 1</span>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Right Sidebar Info Card Container (Remains active for comparative actions) */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-5 animate-fade-in">
          
          {/* Action Card: PMC Quick Actions - GRAY THEME */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 shadow-xs text-slate-700 space-y-4 font-sans">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#065d03] border-b border-slate-200 pb-2.5 flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-[#065d03]" />
              Document PMC Controls
            </h3>

            {/* Lit Review Staging controls */}
            <div 
              className="p-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 cursor-pointer transition-all flex items-start gap-3 shadow-2xs"
              onClick={() => onToggleStage(paper.id)}
            >
              <input
                type="checkbox"
                checked={isStagedForSynthesis}
                onChange={() => {}}
                className="w-4 h-4 rounded border-slate-300 focus:ring-[#065d03] text-[#065d03] cursor-pointer accent-[#065d03] mt-0.5"
                onClick={(e) => e.stopPropagation()}
              />
              <div className="text-xs">
                <span className="font-semibold block text-slate-800">Stage for Literature Synthesis</span>
                <p className="text-[10.5px] text-slate-500 mt-0.5 leading-relaxed font-sans">Include this study in the Multi-Document comparative analysis & summaries.</p>
              </div>
            </div>

            {/* Status indicators */}
            <div className="text-xs space-y-2.5 pt-1.5 font-sans">
              
              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-500 font-medium">Authors:</span>
                <span className="font-bold text-slate-850 text-right max-w-[150px] truncate" title={paper.authors.join(', ')}>{paper.authors.join(', ')}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-500 font-medium">Year:</span>
                <span className="font-mono font-bold text-slate-800 bg-slate-200 px-1.5 rounded">{paper.year}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-500 font-medium">Department:</span>
                <span className="font-semibold text-white bg-[#065d03] border border-emerald-900 px-2 py-0.5 rounded text-[10px]">
                  {paper.category}
                </span>
              </div>

            </div>

          </div>

          {/* Formatted citation box - GRAY THEME */}
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 shadow-xs text-slate-800 space-y-3.5 font-sans">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#065d03] border-b border-slate-200 pb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#065d03]" />
              APA System Citation (7th Ed.)
            </h3>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-[10.5px] sm:text-[11.5px] font-mono text-slate-700 leading-relaxed break-words select-all font-semibold shadow-inner">
              {formatApa7Authors(paper.authors)} ({paper.year}). <span className="italic">{formatApa7Title(paper.title)}</span> [Unpublished manuscript]. {getDepartmentName(paper)}, {paper.campus ? `Elizabeth Seton School (${paper.campus} Campus)` : 'Elizabeth Seton School'}
            </div>
            
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Archived PDF citation citation formatted automatically under standard library regulations regulations. Highlight or click to copy, ready to paste directly.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, FileText, Share2, Clipboard, Trash2, Cpu, ChevronDown, ChevronUp, Check, Link, BookOpen } from 'lucide-react';
import { Paper } from '../types';

interface PaperCardProps {
  paper: Paper;
  isStagedForSynthesis: boolean;
  onToggleStage: (paperId: string) => void;
  onSelectForSummary: (paperId: string) => void;
  onReadFullPaper: (paper: Paper) => void;
  onDelete?: (paperId: string) => void;
}

export default function PaperCard({
  paper,
  isStagedForSynthesis,
  onToggleStage,
  onSelectForSummary,
  onReadFullPaper,
  onDelete
}: PaperCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedDoi, setCopiedDoi] = useState(false);

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'Computer Science':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Biomedicine':
        return 'bg-green-50 text-emerald-800 border-green-200';
      case 'Quantum Physics':
        return 'bg-teal-50 text-teal-800 border-teal-200';
      case 'Neuroscience':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'Materials Science':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Economics':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const copyDoiToClipboard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!paper.doi) return;
    navigator.clipboard.writeText(paper.doi);
    setCopiedDoi(true);
    setTimeout(() => setCopiedDoi(false), 2000);
  };

  return (
    <div
      className={`group bg-white rounded-xl border p-5 transition-all outline-hidden duration-250 hover:shadow-md hover:border-brand-600 ${
        isStagedForSynthesis
          ? 'border-brand-600 bg-brand-50/10 ring-1 ring-brand-100'
          : 'border-slate-250 shadow-xs'
      }`}
    >
      <div className="flex items-start gap-3">
        
        {/* Checkbox for staging synthesis */}
        <div className="pt-1 flex items-center">
          <input
            type="checkbox"
            checked={isStagedForSynthesis}
            onChange={() => onToggleStage(paper.id)}
            className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500 cursor-pointer accent-brand-600"
            title="Stage this publication for Literature Synthesis"
          />
        </div>

        {/* Paper Metadata & Body details */}
        <div className="flex-1 min-w-0">
          
          {/* Tags line */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${getCategoryTheme(paper.category)}`}>
              {paper.category}
            </span>
            {paper.isUserUpload && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border bg-emerald-50 text-emerald-800 border-emerald-100 flex items-center gap-1 max-w-[200px] truncate" title={paper.uploadedFileName || 'Private Deposit'}>
                <FileText className="w-2.5 h-2.5 flex-shrink-0" />
                {paper.uploadedFileName ? `${paper.uploadedFileName}` : 'Private Deposit'}
              </span>
            )}
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
              <Link className="w-3 h-3" />
              {paper.doi || "No DOI Available"}
            </span>
            {paper.doi && (
              <button
                onClick={copyDoiToClipboard}
                className="text-[10px] text-slate-400 hover:text-brand-650 transition-colors flex items-center gap-0.5 cursor-pointer"
                title="Copy DOI identifier"
              >
                {copiedDoi ? (
                  <span className="text-emerald-700 flex items-center gap-0.5 font-mono">
                    <Check className="w-2.5 h-2.5" /> Copied!
                  </span>
                ) : (
                  <Clipboard className="w-2.5 h-2.5" />
                )}
              </button>
            )}
          </div>

          {/* Title and trigger */}
          <h2 
            onClick={() => onReadFullPaper(paper)} 
            className="text-base font-serif font-bold text-[#065d03] hover:text-[#033d01] leading-snug transition-colors cursor-pointer"
          >
            {paper.title}
          </h2>

          {/* Authors */}
          <p className="text-xs text-slate-600 mt-1 font-sans">
            <span className="font-semibold">Authors:</span> {paper.authors.join(", ")}
          </p>

          {/* Academic Role and Research Type Badges (instead of citations) */}
          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 mt-2 mb-3 text-xs text-slate-500 font-sans border-b border-slate-50 pb-2.5">
            <span className="italic text-[11px] text-slate-400">{paper.journal}</span>
            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600">
              {paper.year}
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brand-50 text-brand-800 border border-brand-100">
              <UserRoleIcon className="w-3 h-3" role={paper.authorType} />
              {paper.authorType}
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100">
              {paper.researchType || 'Scholastic Study'}
            </span>
          </div>

          {/* Collapsible Abstract Content */}
          <div className="mt-2 text-xs text-slate-600 font-sans leading-relaxed">
            <p className={isExpanded ? "" : "line-clamp-2"}>
              {paper.abstract}
            </p>
            
            {isExpanded && paper.keywords && paper.keywords.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-50 flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-500 text-[11px] mr-1">Index Keywords:</span>
                {paper.keywords.map(kw => (
                  <span
                    key={kw}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 font-mono px-2 py-0.5 rounded text-[10px] transition-colors hover:border-brand-600"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-1.5 text-brand-600 hover:text-brand-800 font-semibold flex items-center gap-1 transition-colors hover:underline focus:outline-hidden text-[11px] cursor-pointer"
            >
              {isExpanded ? (
                <>
                  Collapse <ChevronUp className="w-3 h-3" />
                </>
              ) : (
                <>
                  Expand Abstract <ChevronDown className="w-3 h-3" />
                </>
              )}
            </button>
          </div>

          {/* Core Card Action Buttons */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onReadFullPaper(paper)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#065d03] hover:bg-[#054a02] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer border border-[#054a02]"
                title="Read the entire document and raw text body"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-250" />
                Read Full Paper
              </button>

              <button
                onClick={() => onToggleStage(paper.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isStagedForSynthesis
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-[#065d03]" />
                {isStagedForSynthesis ? 'Staged (Synthesis)' : 'Stage for Lit Review'}
              </button>
            </div>

            {onDelete && (
              <button
                onClick={() => onDelete(paper.id)}
                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Delete paper from library catalog"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

function UserRoleIcon({ role, className }: { role: 'Learners' | 'Employees'; className?: string }) {
  if (role === 'Learners') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 10v6" />
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="M12 17a6 6 0 0 1-6-6v-1.5l6 3 6-3V11a6 6 0 0 1-6 6Z" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

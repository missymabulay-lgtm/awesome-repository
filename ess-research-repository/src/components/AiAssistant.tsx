/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Cpu, Clipboard, Check, AlertCircle, X, Compass, ListChecks } from 'lucide-react';
import { Paper } from '../types';

interface AiAssistantProps {
  selectedPaper: Paper | null;
  stagedPapers: Paper[];
  onClearSelectedPaper: () => void;
  onRemoveStagedPaper: (id: string) => void;
}

const ACADEMIC_QUOTES = [
  "Synthesizing abstract structures...",
  "Running comparative thematic analysis...",
  "Parsing linguistic parameters of research questions...",
  "Extracting and correlating methodological objectives...",
  "Evaluating comparative scopes and limitations...",
  "Identifying conceptual synergies in staged study designs..."
];

export default function AiAssistant({
  selectedPaper,
  stagedPapers,
  onClearSelectedPaper,
  onRemoveStagedPaper
}: AiAssistantProps) {
  // Loading and result states
  const [isLoadingCompare, setIsLoadingCompare] = useState(false);
  const [compareResult, setCompareResult] = useState<string>('');
  const [compareError, setCompareError] = useState<string>('');
  
  // State for cycling loading quotes
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [copiedText, setCopiedText] = useState(false);

  // Cycle academic quotes when loading is active
  useEffect(() => {
    let interval: any;
    if (isLoadingCompare) {
      interval = setInterval(() => {
        setQuoteIndex(prev => (prev + 1) % ACADEMIC_QUOTES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoadingCompare]);

  const triggerCompare = async () => {
    if (stagedPapers.length < 2) return;
    setIsLoadingCompare(true);
    setCompareResult('');
    setCompareError('');
    try {
      const response = await fetch('/api/papers/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paperIds: stagedPapers.map(p => p.id),
          topic: "Abstract Comparative Review"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The comparison model failed. Please verify API configuration details.");
      }
      setCompareResult(data.synthesis);
    } catch (err: any) {
      console.error(err);
      setCompareError(err.message || "An error occurred during comparison.");
    } finally {
      setIsLoadingCompare(false);
    }
  };

  const handleCopyText = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="bg-white text-slate-800 rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col h-full min-h-[500px] lg:min-h-[650px] sticky top-24">
      
      {/* Workspace Header */}
      <div className="bg-[#065d03] p-4 border-b border-[#054a02] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-200 animate-pulse" />
            <h3 className="font-display font-extrabold text-sm tracking-wide text-white uppercase">AI Research Assistant</h3>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-md px-2 py-0.5 text-[9px] font-mono font-bold text-emerald-100 flex-shrink-0">
            GEMINI v2.4-ACTIVE
          </div>
        </div>
        <p className="text-[11px] text-emerald-100/95 leading-normal font-sans">
          This bot compares the abstracts of at least two papers. Click 'Stage for Lit Review' in each article then select 'Compare Abstracts' to begin.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        
        {/* Staged Synthesis Stack */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">Staged Literature Stack</span>
          {stagedPapers.length > 0 ? (
            <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto pr-1">
               {stagedPapers.map(p => (
                <div key={p.id} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-lg flex items-center justify-between gap-3 transition-colors">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-800 font-sans font-semibold truncate leading-none">{p.title}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-1 truncate italic">
                      {p.journal} ({p.year}) • <span className="text-brand-700 font-semibold">{p.campus || "Unassigned"}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveStagedPaper(p.id)}
                    className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors cursor-pointer"
                    title="Remove from comparison"
                  >
                    <X className="w-3.5 h-3.5 animate-fade-in" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-200 p-5 text-center text-slate-500 text-[11px] leading-relaxed">
              <ListChecks className="w-6 h-6 text-[#065d03]/40 mx-auto mb-2" />
              Staging stack is currently empty.
              <p className="text-[9.5px] text-slate-400 mt-1">Check checkboxes next to papers on the scholastic catalog sheet to stage multiple abstracts for comparative literature review.</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={triggerCompare}
          disabled={stagedPapers.length < 2 || isLoadingCompare}
          className={`w-full py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm border ${
            stagedPapers.length >= 2 && !isLoadingCompare
              ? 'bg-brand-600 hover:bg-brand-700 text-white border-brand-700 cursor-pointer transition-all'
              : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isLoadingCompare ? "Synthesizing Abstracts..." : `Compare Abstracts (${stagedPapers.length} Papers)`}
        </button>

        {/* Results Panel */}
        <div className="flex-1 flex flex-col bg-slate-50/50 border border-slate-200 p-4 rounded-xl relative min-h-[300px]">
          
          {/* Output Action Bar */}
          {compareResult && (
            <div className="absolute right-3 top-3 flex items-center gap-1.5 z-10 bg-white px-2 py-1 rounded border border-slate-200">
              <button
                onClick={() => handleCopyText(compareResult)}
                className="text-[10px] text-slate-500 hover:text-brand-700 transition-colors flex items-center gap-1 cursor-pointer font-mono font-bold"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3" />
                    <span>Copy Output</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Rendering Main Body */}
          {isLoadingCompare ? (
            <div className="my-auto py-10 flex flex-col items-center justify-center gap-4 text-center">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-brand-500/20 border-t-brand-600 animate-spin"></div>
                <Cpu className="w-5 h-5 text-brand-600 absolute top-3.5 left-3.5" />
              </div>
              <div>
                <span className="text-xs text-brand-900 font-mono font-bold animate-pulse uppercase tracking-wider">Generating Abstract Comparison...</span>
                <p className="text-[10px] text-slate-600 mt-1.5 italic font-mono max-w-[240px] mx-auto">
                  "{ACADEMIC_QUOTES[quoteIndex]}"
                </p>
              </div>
            </div>
          ) : compareError ? (
            <div className="my-auto py-8 bg-rose-50 border border-rose-100 p-4 rounded-xl text-center">
              <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
              <h5 className="text-xs text-rose-800 font-bold mt-2 font-mono uppercase tracking-wider">Analysis Blocked</h5>
              <p className="text-[10.5px] text-rose-700 mt-2 bg-white border border-rose-100 rounded px-2.5 py-1.5 font-mono text-left select-all">
                {compareError}
              </p>
              <p className="text-[9.5px] text-slate-500 mt-3 text-left">
                Gemini requires your <b className="text-slate-700">GEMINI_API_KEY</b> to be active in Settings. Access is automatically enabled once standard keys are configured in AI Studio's <b>Settings &gt; Secrets</b>.
              </p>
            </div>
          ) : compareResult ? (
            <div className="text-xs text-slate-700 font-sans leading-relaxed overflow-y-auto max-h-[350px] lg:max-h-[460px] pr-1 prose prose-xs markdown-body">
              <ReactMarkdown>{compareResult}</ReactMarkdown>
            </div>
          ) : (
            <div className="my-auto py-10 text-center text-slate-500 text-[11px] leading-relaxed flex flex-col gap-2 px-6">
              <Compass className="w-8 h-8 text-slate-300 mx-auto" />
              <p>Stage at least 2 papers from the scholastic catalog, then click <b>Compare Abstracts</b> above to compile a comprehensive, real-time thematic literature synthesis of their abstracts.</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

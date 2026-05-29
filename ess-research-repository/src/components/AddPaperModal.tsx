/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Sparkles, Plus, Check, Loader2, BookOpen, AlertCircle, FileText, Compass, UploadCloud, Trash2, Paperclip } from 'lucide-react';
import { Paper } from '../types';

interface AddPaperModalProps {
  onClose: () => void;
  onPaperAdded: (paper: Paper) => void;
  availableCategories: string[];
}

export default function AddPaperModal({
  onClose,
  onPaperAdded,
  availableCategories
}: AddPaperModalProps) {
  const [activeTab, setActiveTab] = useState<'manual' | 'ai'>('ai');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Manual Form States
  const [manualTitle, setManualTitle] = useState('');
  const [manualAuthors, setManualAuthors] = useState('');
  const [manualAbstract, setManualAbstract] = useState('');
  const [manualJournal, setManualJournal] = useState('');
  const [manualYear, setManualYear] = useState<number>(2026);
  const [manualCategory, setManualCategory] = useState('Computer Science');
  const [manualKeywords, setManualKeywords] = useState('');
  const [manualDoi, setManualDoi] = useState('');
  const [manualAuthorType, setManualAuthorType] = useState<'Learners' | 'Employees'>('Learners');
  const [manualResearchType, setManualResearchType] = useState('Experimental Study');
  const [manualCampus, setManualCampus] = useState<'Las Piñas' | 'Cavite'>('Las Piñas');

  // AI Extraction Tool State & File States
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [extractedPaper, setExtractedPaper] = useState<Partial<Paper> | null>(null);

  const processFile = (file: File) => {
    setErrorMsg('');
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('This file is too large. Please upload document files under 8MB.');
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setFileBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = () => {
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setFileBase64(null);
    setErrorMsg('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!manualTitle.trim()) return setErrorMsg('Title is required.');
    if (!manualAuthors.trim()) return setErrorMsg('Authors are required.');
    if (!manualAbstract.trim()) return setErrorMsg('A brief abstract is required.');
    if (!manualYear || manualYear < 1900 || manualYear > 2026) return setErrorMsg('Please enter a valid publication year between 1900 and 2026.');
    if (!manualResearchType.trim()) return setErrorMsg('Type of Research is required.');

    const newPaper: Paper = {
      id: `paper-${Date.now()}`,
      title: manualTitle.trim(),
      authors: manualAuthors.split(',').map(a => a.trim()).filter(Boolean),
      abstract: manualAbstract.trim(),
      journal: manualJournal.trim() || 'Elizabeth Seton School Private Research Repository',
      year: Number(manualYear),
      category: manualCategory.trim() || 'General Research',
      keywords: manualKeywords.split(',').map(k => k.trim()).filter(Boolean),
      doi: manualDoi.trim() || `10.5555/${Math.floor(100000 + Math.random() * 900000)}`,
      fullText: manualAbstract.trim(),
      authorType: manualAuthorType,
      researchType: manualResearchType.trim(),
      campus: manualCampus,
      isUserUpload: true
    };

    onPaperAdded(newPaper);
    setSuccessMsg('Publication successfully registered to ESS private research catalog.');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleAiExtract = async () => {
    if (!rawText.trim() && !fileBase64) {
      return setErrorMsg('Please paste some text draft, notes, abstract, or drop and drop an actual file to upload.');
    }
    setErrorMsg('');
    setIsLoadingAi(true);
    setExtractedPaper(null);

    try {
      const payload: any = {};
      if (fileBase64 && selectedFile) {
        payload.fileData = fileBase64;
        payload.mimeType = selectedFile.type;
        payload.fileName = selectedFile.name;
      } else {
        payload.text = rawText;
      }

      const response = await fetch('/api/papers/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The server could not analyze and extract scientific metadata from this source.");
      }

      setExtractedPaper(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to analyze document materials. Please ensure the Gemini API key is configured or fallback to manual registration.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleApproveExtractedPaper = () => {
    if (!extractedPaper) return;
    setErrorMsg('');
    setSuccessMsg('');

    // Safely parse authors (handles string vs array from direct custom admin editing)
    let finalAuthors: string[] = [];
    if (Array.isArray(extractedPaper.authors)) {
      finalAuthors = extractedPaper.authors;
    } else if (typeof extractedPaper.authors === 'string') {
      finalAuthors = (extractedPaper.authors as string).split(',').map(a => a.trim()).filter(Boolean);
    }

    // Safely parse keywords (handles string vs array from direct custom admin editing)
    let finalKeywords: string[] = [];
    if (Array.isArray(extractedPaper.keywords)) {
      finalKeywords = extractedPaper.keywords;
    } else if (typeof extractedPaper.keywords === 'string') {
      finalKeywords = (extractedPaper.keywords as string).split(',').map(k => k.trim()).filter(Boolean);
    }

    const finalPaper: Paper = {
      id: `paper-${Date.now()}`,
      title: extractedPaper.title || 'Untitled Publication',
      authors: finalAuthors.length > 0 ? finalAuthors : ['Anonymous Scholar'],
      abstract: extractedPaper.abstract || 'No abstract extracted.',
      journal: extractedPaper.journal || 'Peer Reviewed Publication Space',
      year: Number(extractedPaper.year) || 2026,
      category: extractedPaper.category || 'Computer Science',
      keywords: finalKeywords,
      doi: extractedPaper.doi || `10.5555/${Math.floor(100000 + Math.random() * 900000)}`,
      fullText: extractedPaper.fullText || rawText || `[Formally Uploaded Scientific File]`,
      uploadedFileName: extractedPaper.uploadedFileName || (selectedFile ? selectedFile.name : undefined),
      authorType: extractedPaper.authorType || 'Learners',
      researchType: extractedPaper.researchType || 'Applied Study',
      isUserUpload: true
    };

    onPaperAdded(finalPaper);
    setSuccessMsg('AI-Parsed publication successfully registered to the catalog.');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleUpdateExtractedField = (key: keyof Paper, value: any) => {
    setExtractedPaper(prev => {
      if (!prev) return null;
      return { ...prev, [key]: value };
    });
  };

  const loadAiPresetExample = () => {
    clearFile();
    setRawText(`TITLE PROP: Carbon Nanotubes as Synaptic Elements in Neuromorphic Processors

DRAFT BY: David Ross (Stanford), Kim Chen (UC Berkeley) - Learners track
TYPE: Experimental Research
ABSTRACT IDEAS:
Our current Silicon architecture is running hot. We tested Single-walled carbon nanotubes (SWNTs) as artificial synapses. They conduct highly tunable voltages. When a pulse stimulates them, they exhibit short-term plasticity (typical biological behaviour). We evaluated these with a 10x10 crossbar array simulating standard digit recognition. Outperformed silicon synapses under high thermal limits. 

CONFERENCE NOTES:
Probably going into Carbon Nanotechnology Letters (CNL), maybe publication planned for 2026.`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
      
      {/* Container Area */}
      <div className="relative bg-white rounded-2xl w-full max-w-2xl border border-slate-200 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-brand-50 text-brand-700 rounded-lg border border-brand-100">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-display font-bold text-slate-800">
                Deposit Research File
              </h2>
              <p className="text-xs text-slate-400">Upload private PDFs or draft files to ESS Repository</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Links Selector */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 font-mono text-xs font-semibold">
          <button
            onClick={() => {
              setActiveTab('ai');
              setErrorMsg('');
            }}
            className={`flex-1 py-3 text-center border-b-2 tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'ai'
                ? 'border-brand-600 text-brand-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-brand-600" />
            AI Document Upload & Smart Parse
          </button>
          <button
            onClick={() => {
              setActiveTab('manual');
              setErrorMsg('');
            }}
            className={`flex-1 py-3 text-center border-b-2 tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'manual'
                ? 'border-brand-600 text-brand-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Plus className="w-4 h-4 text-slate-500" />
            Manual Setup (Standard Catalog)
          </button>
        </div>

        {/* Error/Success indicators */}
        <div className="px-6 pt-4">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Operation Problem</p>
                <p className="mt-0.5 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-850 p-3 rounded-lg text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-550 flex-shrink-0" />
              <span className="font-semibold">{successMsg}</span>
            </div>
          )}
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* 1. MANUAL SETUP PANEL */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="flex flex-col gap-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {/* Title */}
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robust Machine Learning Models for Cardiac Vascular Transfections"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Authors */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Authors (comma separated) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins, Kenji Takahashi"
                    value={manualAuthors}
                    onChange={(e) => setManualAuthors(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Journal */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Journal/Conference (should not be required info)</label>
                  <input
                    type="text"
                    placeholder="e.g. Nature Biotechnology (optional)"
                    value={manualJournal}
                    onChange={(e) => setManualJournal(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Department */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Department *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science, Medicine, Quantum Physics"
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden font-sans"
                  />
                </div>

                {/* Year */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Year *</label>
                  <input
                    type="number"
                    required
                    min={1900}
                    max={2026}
                    value={manualYear}
                    onChange={(e) => setManualYear(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Author role category */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Author role category *</label>
                  <select
                    value={manualAuthorType}
                    onChange={(e) => setManualAuthorType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden font-sans"
                  >
                    <option value="Learners">Learners (Students & Trainees)</option>
                    <option value="Employees">Employees (Faculty & Staff)</option>
                  </select>
                </div>

                {/* Type of research */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Type of research *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Experimental, Applied, Case Study"
                    value={manualResearchType}
                    onChange={(e) => setManualResearchType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Keywords */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Keywords (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Genetic engineering, CRISPR, Vector tropic"
                    value={manualKeywords}
                    onChange={(e) => setManualKeywords(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden"
                  />
                </div>

                {/* Campus */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Campus *</label>
                  <select
                    value={manualCampus}
                    onChange={(e) => setManualCampus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden font-sans"
                  >
                    <option value="Las Piñas">Las Piñas</option>
                    <option value="Cavite">Cavite</option>
                  </select>
                </div>

                {/* DOI indicator */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Digital Object Identifier (DOI)</label>
                  <input
                    type="text"
                    placeholder="e.g. 10.1038/s41587-x"
                    value={manualDoi}
                    onChange={(e) => setManualDoi(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden font-mono"
                  />
                </div>

                {/* Abstract Text block */}
                <div className="md:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Abstract *</label>
                  <textarea
                    required
                    placeholder="Enter the comprehensive paper abstract or clinical context summaries..."
                    value={manualAbstract}
                    onChange={(e) => setManualAbstract(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-hidden min-h-[100px]"
                    rows={4}
                  />
                </div>

              </div>

              {/* Submit panel */}
              <div className="mt-4 border-t border-slate-100 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Index Publication
                </button>
              </div>

            </form>
          )}

          {/* 2. AI SMART SCAN PANEL */}
          {activeTab === 'ai' && (
            <div className="flex flex-col gap-5">
              
              {!extractedPaper ? (
                <div className="flex flex-col gap-4">
                  
                  {/* Informational Header Badge explaining private repository policy */}
                  <div className="bg-brand-50 border border-brand-100 p-4 rounded-xl flex items-start gap-3 text-brand-900 leading-relaxed">
                    <Sparkles className="w-5 h-5 text-brand-700 flex-shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold mb-0.5">ESS Research Repository Upload Protocol</p>
                      This repository is specifically designed for your private research documents, drafts, abstracts, and internal files—not general internet articles. Upload or paste your original scientific files below for private AI indexing.
                    </div>
                  </div>

                  {/* Drag and Drop File Upload Area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all ${
                      isDragActive
                        ? 'border-brand-500 bg-brand-50/50'
                        : selectedFile
                        ? 'border-emerald-400 bg-emerald-50/20'
                        : 'border-slate-200 hover:border-brand-600 bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="file"
                      id="file-upload-input"
                      accept=".pdf,.txt,.md,.json"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {selectedFile ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
                          <FileText className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800 break-all max-w-[340px]">
                            {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {(selectedFile.size / 1024).toFixed(1)} KB (Ready for Indexing)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={clearFile}
                          className="mt-2 text-[11px] text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove File
                        </button>
                      </div>
                    ) : (
                      <label htmlFor="file-upload-input" className="cursor-pointer flex flex-col items-center gap-1.5 w-full h-full py-4">
                        <UploadCloud className="w-10 h-10 text-brand-600/70 stroke-1" />
                        <span className="text-xs font-semibold text-slate-700">
                          Drag and drop your research PDF or file here
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          Or <b className="text-brand-600 hover:underline">browse files</b> to upload from device
                        </span>
                        <span className="text-[9.5px] text-slate-400 font-mono mt-1">
                          Supports PDF, TXT, MD, JSON (Max 8MB)
                        </span>
                      </label>
                    )}
                  </div>

                  {/* Or plain text input */}
                  {!selectedFile && (
                    <div className="flex flex-col gap-1.5 mt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Or Paste Scientific Materials Directly</label>
                        <button
                          onClick={loadAiPresetExample}
                          className="text-[10.5px] text-brand-650 hover:text-brand-800 font-mono font-medium cursor-pointer"
                        >
                          ⚡ Load Sample Abstract
                        </button>
                      </div>
                      <textarea
                        placeholder="Alternatively, paste raw scientific abstracts, drafts, project ideas, or notes here..."
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 outline-none min-h-[120px] font-sans"
                        rows={4}
                      />
                    </div>
                  )}

                  {selectedFile && (
                    <div className="bg-emerald-50 border border-emerald-100.5 px-3 py-2 rounded-lg text-[11px] text-emerald-800 font-sans flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
                      File attached. Gemini will perform complete semantic extraction of this scientific document file.
                    </div>
                  )}

                  <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleAiExtract}
                      disabled={isLoadingAi || (!rawText.trim() && !fileBase64)}
                      className={`px-5 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all shadow-xs ${
                        isLoadingAi || (!rawText.trim() && !fileBase64)
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                          : 'bg-brand-600 hover:bg-brand-700 text-white cursor-pointer hover:shadow-xs'
                      }`}
                    >
                      {isLoadingAi ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Indexing & Structuring...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Execute AI File Extraction
                        </>
                      )}
                    </button>
                  </div>

                </div>
              ) : (
                             // Review Extracted Result Panel
                <div className="flex flex-col gap-4 border border-slate-200 p-4 bg-slate-50/50 rounded-xl font-sans">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Extraction Results Review</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExtractedPaper(null)}
                      className="text-xs text-brand-600 hover:text-brand-800 font-mono font-semibold cursor-pointer"
                    >
                      ← Re-upload / Customize Materials
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                    
                    {/* Title */}
                    <div className="md:col-span-2 flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Extracted Title</span>
                      <input
                        type="text"
                        value={extractedPaper.title || ''}
                        onChange={(e) => handleUpdateExtractedField('title', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-800 font-semibold"
                      />
                    </div>

                    {/* Authors */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Calculated Authors (comma separated)</span>
                      <input
                        type="text"
                        value={Array.isArray(extractedPaper.authors) ? extractedPaper.authors.join(', ') : (extractedPaper.authors || '')}
                        onChange={(e) => handleUpdateExtractedField('authors', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700 font-medium"
                      />
                    </div>

                    {/* Journal / Venue */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Assigned Venue</span>
                      <input
                        type="text"
                        value={extractedPaper.journal || ''}
                        onChange={(e) => handleUpdateExtractedField('journal', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700 italic font-medium"
                      />
                    </div>

                    {/* Category (Repository Track) */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Repository Track Discipline</span>
                      <input
                        type="text"
                        value={extractedPaper.category || ''}
                        onChange={(e) => handleUpdateExtractedField('category', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-brand-800 font-semibold"
                      />
                    </div>

                    {/* Publication Year */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Publish Year</span>
                      <input
                        type="number"
                        min={1900}
                        max={2026}
                        value={extractedPaper.year || 2026}
                        onChange={(e) => handleUpdateExtractedField('year', Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 font-mono text-slate-700"
                      />
                    </div>

                    {/* DOI */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Assigned DOI Identifier</span>
                      <input
                        type="text"
                        value={extractedPaper.doi || ''}
                        onChange={(e) => handleUpdateExtractedField('doi', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700 font-mono"
                      />
                    </div>

                    {/* Author Group */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Scholar Author Group</span>
                      <select
                        value={extractedPaper.authorType || 'Learners'}
                        onChange={(e) => handleUpdateExtractedField('authorType', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700 font-sans"
                      >
                        <option value="Learners">Learners (Students & Trainees)</option>
                        <option value="Employees">Employees (Faculty & Staff)</option>
                      </select>
                    </div>

                    {/* Research Type */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Type of Research</span>
                      <input
                        type="text"
                        value={extractedPaper.researchType || ''}
                        onChange={(e) => handleUpdateExtractedField('researchType', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700 font-sans"
                      />
                    </div>

                    {/* Keywords / Tags */}
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Extracted Tag Keywords (comma separated)</span>
                      <input
                        type="text"
                        value={Array.isArray(extractedPaper.keywords) ? extractedPaper.keywords.join(', ') : (extractedPaper.keywords || '')}
                        onChange={(e) => handleUpdateExtractedField('keywords', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 text-slate-700"
                      />
                    </div>

                    {/* Source file info if present */}
                    {selectedFile && (
                      <div className="md:col-span-2 bg-slate-100 p-2 rounded border border-slate-200 flex items-center gap-1.5 font-sans text-slate-600 text-[11px]">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                        Sourced directly from uploaded file: <b className="text-slate-800 break-all">{selectedFile.name}</b>
                      </div>
                    )}

                    {/* Abstract */}
                    <div className="md:col-span-2 flex flex-col gap-1">
                      <span className="font-semibold text-slate-400 font-mono text-[10px] uppercase block">Generated Academic Abstract</span>
                      <textarea
                        value={extractedPaper.abstract || ''}
                        onChange={(e) => handleUpdateExtractedField('abstract', e.target.value)}
                        className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200 text-slate-600 leading-relaxed text-xs focus:outline-hidden focus:ring-2 focus:ring-brand-100 focus:border-brand-600 min-h-[80px]"
                        rows={3}
                      />
                    </div>

                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end gap-2 font-sans">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleApproveExtractedPaper}
                      className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Approve & Formally Catalog
                    </button>
                  </div>

                </div>

              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Filter, RotateCcw, SortAsc, SortDesc, Calendar, Award, BookOpen, Search, User, Layers } from 'lucide-react';
import { FilterOptions } from '../types';

interface SidebarFiltersProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  availableCategories: string[];
}

export default function SidebarFilters({
  filters,
  setFilters,
  availableCategories
}: SidebarFiltersProps) {
  
  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchQuery: e.target.value }));
  };

  const toggleCategory = (cat: string) => {
    setFilters(prev => {
      const exists = prev.categories.includes(cat);
      if (exists) {
        return { ...prev, categories: prev.categories.filter(c => c !== cat) };
      } else {
        return { ...prev, categories: [...prev.categories, cat] };
      }
    });
  };

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      categories: [],
      yearMin: 2020,
      yearMax: 2026,
      journal: '',
      authorType: 'all',
      researchType: '',
      sortBy: 'year',
      sortOrder: 'desc',
      campus: 'all'
    });
  };

  return (
    <div className="flex flex-col gap-4 sticky top-24">
      
      {/* 1. Search Block (Green, popping) */}
      <div className="bg-[#065d03] text-white p-4.5 rounded-xl border border-[#054a02] shadow-md flex flex-col gap-1.5 transition-all">
        <label className="text-xs font-extrabold text-emerald-100 font-sans uppercase tracking-widest flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-emerald-200" />
          Search
        </label>
        <div className="relative mt-1">
          <input
            type="text"
            placeholder="Search keywords, DOI, title, authors..."
            value={filters.searchQuery}
            onChange={handleQueryChange}
            className="w-full pl-9 pr-4 py-2 bg-white text-slate-800 placeholder-slate-400 border border-transparent rounded-lg text-sm transition-all font-sans focus:outline-hidden focus:ring-4 focus:ring-emerald-400/50 outline-hidden"
          />
          <Search className="w-4 h-4 text-emerald-700 absolute left-3 top-3" />
        </div>
      </div>

      {/* 2. Sorting options - Labeled "Sort" in Green, with "All" option */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-2.5 shadow-xs">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold text-[#065d03] uppercase tracking-widest flex items-center gap-1.5">
            Sort
          </label>
          <button
            onClick={resetFilters}
            className="text-xs text-slate-400 hover:text-[#065d03] flex items-center gap-1 transition-colors font-mono cursor-pointer"
            title="Reset all filters to defaults"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
        <div className="flex gap-2">
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 outline-hidden focus:border-[#065d03] focus:ring-2 focus:ring-emerald-100"
          >
            <option value="all">All</option>
            <option value="year">By year</option>
            <option value="title">By title</option>
            <option value="author">By author</option>
            <option value="researchType">By type of research</option>
            <option value="keyword">By keyword</option>
            <option value="discipline">By discipline</option>
            <option value="authorType">By type of authors</option>
            <option value="campus">By campus</option>
          </select>
          <button
            onClick={() => setFilters(prev => ({ ...prev, sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' }))}
            className="px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg hover:border-[#065d03] text-slate-600 hover:text-[#065d03] transition-colors cursor-pointer"
            title={filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          >
            {filters.sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3. Advanced Filter Block (Green Font Title) */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-4 shadow-xs">
        <label className="text-xs font-extrabold text-[#065d03] uppercase tracking-widest">
          Advanced Filter
        </label>

        {/* Year range */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#065d03]" />
            Years ({filters.yearMin} - {filters.yearMax})
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex flex-col gap-0.5">
              <span className="text-[9px] text-slate-400 uppercase font-mono">From</span>
              <input
                type="number"
                min={2000}
                max={2026}
                value={filters.yearMin}
                onChange={(e) => setFilters(prev => ({ ...prev, yearMin: Math.min(Number(e.target.value), prev.yearMax) }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 outline-hidden font-mono focus:bg-white focus:border-[#065d03]"
              />
            </div>
            <span className="text-slate-400 pt-3 font-mono">-</span>
            <div className="flex-1 flex flex-col gap-0.5">
              <span className="text-[9px] text-slate-400 uppercase font-mono">To</span>
              <input
                type="number"
                min={2000}
                max={2026}
                value={filters.yearMax}
                onChange={(e) => setFilters(prev => ({ ...prev, yearMax: Math.max(Number(e.target.value), prev.yearMin) }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 outline-hidden font-mono focus:bg-white focus:border-[#065d03]"
              />
            </div>
          </div>
        </div>

        {/* Department checklist */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Department</label>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
            {availableCategories.map(cat => {
              const isChecked = filters.categories.includes(cat);
              return (
                <label
                  key={cat}
                  className={`flex items-center gap-2 px-2 py-1 rounded-lg border text-xs cursor-pointer transition-all ${
                    isChecked
                      ? 'border-emerald-200 bg-emerald-50/50 text-emerald-900 font-medium'
                      : 'border-transparent hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCategory(cat)}
                    className="rounded border-slate-300 text-[#065d03] focus:ring-emerald-500 w-3.5 h-3.5 accent-[#065d03] cursor-pointer"
                  />
                  <span className="flex-1 truncate">{cat}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Type of Research Filter */}
        <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#065d03]" />
            Type of Research
          </label>
          <input
            type="text"
            placeholder="e.g., Experimental, Case Study"
            value={filters.researchType}
            onChange={(e) => setFilters(prev => ({ ...prev, researchType: e.target.value }))}
            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:border-[#065d03] focus:ring-2 focus:ring-emerald-100 bg-slate-50/50"
          />
        </div>

        {/* Type of Author Filter */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-[#065d03]" />
            Type of Authors
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['all', 'Learners', 'Employees'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setFilters(prev => ({ ...prev, authorType: type }))}
                className={`px-1 py-1 text-[10px] font-semibold border rounded-md transition-all capitalize cursor-pointer ${
                  filters.authorType === type
                    ? 'bg-[#065d03] border-[#054a02] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {type === 'all' ? 'All Roles' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Campus Filter */}
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#065d03]" />
            Campus
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['all', 'Las Piñas', 'Cavite'] as const).map(campus => (
              <button
                key={campus}
                type="button"
                onClick={() => setFilters(prev => ({ ...prev, campus }))}
                className={`px-1 py-1 text-[10px] font-semibold border rounded-md transition-all capitalize cursor-pointer ${
                  (filters.campus || 'all') === campus
                    ? 'bg-[#065d03] border-[#054a02] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {campus === 'all' ? 'All' : campus}
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

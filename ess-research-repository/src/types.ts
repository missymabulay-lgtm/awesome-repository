/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  authorType: 'Learners' | 'Employees';
  abstract: string;
  journal: string;
  year: number;
  category: string; // discipline
  keywords: string[];
  researchType: string; // type of research
  doi?: string;
  fullText?: string;
  uploadedFileName?: string;
  isUserUpload?: boolean;
  campus?: 'Las Piñas' | 'Cavite';
}

export interface FilterOptions {
  searchQuery: string;
  categories: string[]; // disciplines
  yearMin: number;
  yearMax: number;
  journal: string;
  authorType: 'all' | 'Learners' | 'Employees';
  researchType: string;
  sortBy: 'all' | 'title' | 'author' | 'year' | 'researchType' | 'keyword' | 'discipline' | 'authorType' | 'campus';
  sortOrder: 'asc' | 'desc';
  campus?: 'all' | 'Las Piñas' | 'Cavite';
}

export interface SummaryRequest {
  paperId: string;
  mode: 'quick' | 'methodology' | 'findings' | 'critical';
}

export interface SynthesisRequest {
  paperIds: string[];
  topic: string;
}

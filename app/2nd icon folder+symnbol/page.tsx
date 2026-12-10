'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Eye, FileText, Search, Upload } from 'lucide-react';
import { supabase, QuestionPaper } from '@/lib/supabase';

const BRANCHES = [
  'Common (All Branches)',
  'CSE',
  'CSE (Cyber Security)',
  'CSE (AI & ML) - CSM',
  'CSE (IDP)',
  'CSE (IDDMP)',
  'CSE (IIBMP)',
  'MET',
  'ECE',
  'EEE',
  'MECH',
  'GEO',
  'CIVIL',
  'CHEM',
  'BIO',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export default function HomePage() {
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('All');
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');

  useEffect(() => {
    async function fetchPapers() {
      setLoading(true);
      const { data, error } = await supabase
        .from('papers')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setPapers(data);
      }
      setLoading(false);
    }

    fetchPapers();
  }, []);

  function handleYearChange(selectedYear: string) {
    setYear(selectedYear);
    setSemester('');
  }

  const filteredPapers = papers.filter((paper) => {
    const matchesSearch =
      paper.subject_name.toLowerCase().includes(search.toLowerCase()) ||
      paper.subject_code.toLowerCase().includes(search.toLowerCase());
    const matchesBranch =
      branch === 'All' ||
      paper.branch === branch ||
      paper.branch === 'Common (All Branches)';
    const matchesYear = !year || paper.regulation === year;
    const matchesSem = !semester || String(paper.semester) === semester;

    return matchesSearch && matchesBranch && matchesYear && matchesSem;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="JNTUH Old Papers Logo"
              className="h-12 w-12 rounded-full border border-slate-200 bg-white object-contain p-0.5"
            />
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#1b365d] sm:text-xl">
                JNTUH OLD PAPERS
              </h1>
              <p className="text-[11px] font-semibold tracking-wider text-amber-700 uppercase">
                Gateway to Excellence
              </p>
            </div>
          </div>

          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1b365d] px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#142947]"
          >
            <Upload className="h-4 w-4" />
            <span>Contribute Paper</span>
          </Link>
        </div>
      </header>

      {/* Search & Filters */}
      <section className="mx-auto max-w-5xl px-4 pt-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="relative">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by subject code or subject name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2.5 pr-4 pl-10 text-sm focus:border-[#1b365d] focus:outline-none"
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={year}
              onChange={(e) => handleYearChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
            >
              <option value="">All Years</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              disabled={!year}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              {!year ? (
                <option value="">Select Year First</option>
              ) : (
                <>
                  <option value="">All Semesters</option>
                  <option value="1">1st Semester</option>
                  <option value="2">2nd Semester</option>
                </>
              )}
            </select>
          </div>
        </div>
      </section>

      {/* Papers List */}
      <section className="mx-auto max-w-5xl px-4 py-6">
        {loading ? (
          <p className="py-12 text-center text-sm text-slate-500">Loading question papers...</p>
        ) : filteredPapers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
            <FileText className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No question papers match your filters.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Contribute Paper&rdquo; at the top right to upload your PDF.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredPapers.map((paper) => (
              <div
                key={paper.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-amber-400"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[#1b365d]">
                      {paper.branch}
                    </span>
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">
                      {paper.regulation}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                      {paper.semester === 1
                        ? '1st Sem'
                        : paper.semester === 2
                          ? '2nd Sem'
                          : `Sem ${paper.semester}`}
                    </span>
                    <span className="ml-auto text-slate-500">
                      {paper.exam_year} • {paper.exam_type}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
                    {paper.subject_code}
                  </p>
                  <h2 className="text-base font-bold text-slate-900">{paper.subject_name}</h2>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <a
                    href={paper.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </a>
                  <a
                    href={`${paper.file_url}?download=`}
                    download
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1b365d] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#142947]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Mail,
  MessageSquarePlus,
  Search,
  Upload,
  X,
} from 'lucide-react';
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

  const handleDownload = async (paper: QuestionPaper) => {
    setPapers((prev) =>
      prev.map((p) =>
        p.id === paper.id
          ? {
              ...p,
              downloads:
                ((p as QuestionPaper & { downloads?: number }).downloads ?? 0) + 1,
            }
          : p
      )
    );
    await supabase.rpc('increment_downloads', { paper_id: String(paper.id) });
  };

  // Request Paper Modal States
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqType, setReqType] = useState<'Question Paper' | 'Syllabus Paper'>(
    'Question Paper'
  );
  const [reqBranch, setReqBranch] = useState('CSE');
  const [reqYear, setReqYear] = useState('');
  const [reqSemester, setReqSemester] = useState('');
  const [reqSubjectCode, setReqSubjectCode] = useState('');
  const [reqSubjectName, setReqSubjectName] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqSuccess, setReqSuccess] = useState(false);
  const [reqError, setReqError] = useState('');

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

  function openRequestModal() {
    setReqSuccess(false);
    setReqError('');
    setReqType('Question Paper');
    if (branch !== 'All') setReqBranch(branch);
    if (year) setReqYear(year);
    if (semester) setReqSemester(semester);
    if (search.trim()) setReqSubjectName(search.trim());
    setShowRequestModal(true);
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReqError('');

    if (!reqYear || !reqSemester || !reqSubjectName.trim()) {
      setReqError(
        reqType === 'Syllabus Paper'
          ? 'Please select Year, Semester, and enter Syllabus Name.'
          : 'Please select Year, Semester, and enter Subject Name.'
      );
      return;
    }

    const rawName = reqSubjectName.trim();
    const formattedSubjectName =
      reqType === 'Syllabus Paper' &&
      !rawName.toUpperCase().startsWith('[SYLLABUS]')
        ? `[SYLLABUS] ${rawName}`
        : rawName;

    setReqSubmitting(true);
    try {
      const { error } = await supabase.from('paper_requests').insert({
        branch: reqBranch,
        year: reqYear,
        semester: reqSemester,
        subject_code: reqSubjectCode.trim().toUpperCase(),
        subject_name: formattedSubjectName,
        status: 'pending',
      });

      if (error) throw error;

      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'request',
          request_type: reqType,
          branch: reqBranch,
          regulation: reqYear,
          semester: reqSemester,
          subject_code:
            reqSubjectCode.trim().toUpperCase() ||
            (reqType === 'Syllabus Paper' ? 'SYLLABUS' : 'N/A'),
          subject_name: formattedSubjectName,
        }),
      }).catch(() => {});

      setReqSuccess(true);
    } catch {
      setReqError('Could not submit request. Please try again.');
    } finally {
      setReqSubmitting(false);
    }
  }

  function getSemPackLabel(
    yearValue?: string | null,
    semValue?: number | string | null
  ) {
    const yearNum = (yearValue ?? '').match(/^\d+/)?.[0];
    const semNum = String(semValue ?? '').match(/\d+/)?.[0];
    if (yearNum && semNum) return `${yearNum}-${semNum}`;
    return `Sem ${semValue ?? ''}`.trim();
  }

  const filteredPapers = papers.filter((paper) => {
    const query = search.trim().toLowerCase();
    const packLabel = getSemPackLabel(
      paper.regulation,
      paper.semester
    ).toLowerCase();
    const matchesSearch =
      !query ||
      (paper.subject_name ?? '').toLowerCase().includes(query) ||
      (paper.subject_code ?? '').toLowerCase().includes(query) ||
      (paper.branch ?? '').toLowerCase().includes(query) ||
      packLabel.includes(query);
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
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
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
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-slate-200/80 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#1b365d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                  FOUNDER : VIVEK
                </span>
                <span className="text-xs text-slate-300">|</span>
                <span className="text-[11px] font-semibold text-slate-600">
                  CO-FOUNDERS :{' '}
                  <span className="font-bold text-[#1b365d]">
                    Lokesh &amp; Ranjeeth
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openRequestModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1b365d] bg-white px-3.5 py-2 text-sm font-medium text-[#1b365d] transition hover:bg-slate-50"
            >
              <MessageSquarePlus className="h-4 w-4" />
              <span>Request Paper</span>
            </button>

            <Link
              href="/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b365d] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#142947]"
            >
              <Upload className="h-4 w-4" />
              <span>Contribute Paper</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Search & Filters */}
      <section className="mx-auto max-w-5xl px-4 pt-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="relative">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by department, 1-1 / 1-2, syllabus, or subject..."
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
          <p className="py-12 text-center text-sm text-slate-500">
            Loading question papers...
          </p>
        ) : filteredPapers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <FileText className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No question papers or syllabus match your filters yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Need a question paper or syllabus? Let us know and it will typically be uploaded within 24 hours.
            </p>
            <button
              type="button"
              onClick={openRequestModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1b365d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#142947]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Request Paper / Syllabus
            </button>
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
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-900">
                      {getSemPackLabel(paper.regulation, paper.semester)} Pack
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                      {paper.regulation} •{' '}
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

                  <h2 className="mt-2.5 text-base font-bold text-slate-900">
                    {paper.subject_name}
                  </h2>
                  {paper.subject_code && (
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-semibold text-slate-700">
                        Subjects Included:{' '}
                      </span>
                      {paper.subject_code}
                    </p>
                  )}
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
                    onClick={() => handleDownload(paper)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1b365d] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#142947]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      Download (
                      {(paper as QuestionPaper & { downloads?: number })
                        .downloads ?? 0}
                      )
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const pack = getSemPackLabel(
                        paper.regulation,
                        paper.semester
                      );
                      const subjectsLine = paper.subject_code
                        ? `Subjects: ${paper.subject_code}\n`
                        : '';
                      const text = `📄 *${paper.subject_name}* (${pack} Pack)\n📚 ${paper.branch} • ${paper.regulation} • Sem ${paper.semester} (${paper.exam_year} ${paper.exam_type})\n${subjectsLine}\nDownload JNTUH Old Question Paper here:\n${window.location.origin}`;
                      window.open(
                        `https://wa.me/?text=${encodeURIComponent(text)}`,
                        '_blank',
                        'noopener,noreferrer'
                      );
                    }}
                    title="Share on WhatsApp"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 fill-current"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.19.73-.85.93-1.14.19-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.13.07.72-.17 1.4z" />
                    </svg>
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Request Question Paper / Syllabus Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#1b365d]">
                  Request Paper / Syllabus
                </h2>
                <p className="text-xs text-slate-500">
                  Request a question paper or syllabus — typically uploaded within 24 hrs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {reqSuccess ? (
              <div className="py-5 text-center">
                <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {reqType === 'Syllabus Paper'
                    ? 'Syllabus Request Submitted!'
                    : 'Request Submitted!'}
                </h3>
                <p className="mt-1.5 text-sm font-semibold text-emerald-700">
                  It will typically be uploaded within 24 hrs.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Please check back on JNTUH Old Papers soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowRequestModal(false);
                    setReqSuccess(false);
                    setReqType('Question Paper');
                    setReqSubjectCode('');
                    setReqSubjectName('');
                  }}
                  className="mt-5 w-full rounded-lg bg-[#1b365d] py-2.5 text-sm font-semibold text-white hover:bg-[#142947]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="mt-4 space-y-3.5">
                {reqError && (
                  <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                    {reqError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Request Type
                  </label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReqType('Question Paper')}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        reqType === 'Question Paper'
                          ? 'border-[#1b365d] bg-[#1b365d] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Question Paper
                    </button>
                    <button
                      type="button"
                      onClick={() => setReqType('Syllabus Paper')}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        reqType === 'Syllabus Paper'
                          ? 'border-[#1b365d] bg-[#1b365d] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Syllabus Paper
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Branch
                  </label>
                  <select
                    value={reqBranch}
                    onChange={(e) => setReqBranch(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600">
                      Year
                    </label>
                    <select
                      required
                      value={reqYear}
                      onChange={(e) => {
                        setReqYear(e.target.value);
                        setReqSemester('');
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                    >
                      <option value="" disabled>
                        Select Year
                      </option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600">
                      Semester
                    </label>
                    <select
                      required
                      value={reqSemester}
                      onChange={(e) => setReqSemester(e.target.value)}
                      disabled={!reqYear}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="" disabled>
                        {reqYear ? 'Select Sem' : 'Year First'}
                      </option>
                      <option value="1">1st Semester</option>
                      <option value="2">2nd Semester</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    {reqType === 'Syllabus Paper'
                      ? 'Regulation / Code (Optional)'
                      : 'Subject Code (Optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      reqType === 'Syllabus Paper'
                        ? 'e.g., R22 or SYLLABUS'
                        : 'e.g., CS301PC'
                    }
                    value={reqSubjectCode}
                    onChange={(e) => setReqSubjectCode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    {reqType === 'Syllabus Paper'
                      ? 'Syllabus Name / Details *'
                      : 'Subject Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      reqType === 'Syllabus Paper'
                        ? 'e.g., CSE 1-1 Full Syllabus'
                        : 'e.g., Data Structures'
                    }
                    value={reqSubjectName}
                    onChange={(e) => setReqSubjectName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reqSubmitting}
                  className="w-full rounded-lg bg-[#1b365d] py-2.5 text-sm font-semibold text-white transition hover:bg-[#142947] disabled:opacity-50"
                >
                  {reqSubmitting
                    ? 'Submitting Request...'
                    : reqType === 'Syllabus Paper'
                      ? 'Submit Syllabus Request'
                      : 'Submit Request'}
                </button>

                <div className="border-t border-slate-100 pt-3 text-center">
                  <p className="text-[11px] text-slate-500">
                    Already have the question paper or syllabus PDF?
                  </p>
                  <Link
                    href="/upload"
                    onClick={() => setShowRequestModal(false)}
                    className="mt-1.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Question / Syllabus Paper</span>
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Gmail Help Button */}
      <a
        href="mailto:universitypapersvivek@gmail.com?subject=JNTUH%20Old%20Papers%20-%20Need%20Help&body=Hi%2C%0A%0AI%20am%20having%20trouble%20downloading%20or%20finding%20a%20paper%20on%20the%20website.%0A%0ASubject%20%2F%20Issue%3A%20"
        onClick={(e) => {
          const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
          if (!isMobile) {
            e.preventDefault();
            window.open(
              'https://mail.google.com/mail/?view=cm&fs=1&to=universitypapersvivek@gmail.com&su=JNTUH%20Old%20Papers%20-%20Need%20Help&body=Hi%2C%0A%0AI%20am%20having%20trouble%20downloading%20or%20finding%20a%20paper%20on%20the%20website.%0A%0ASubject%20%2F%20Issue%3A%20',
              '_blank',
              'noopener,noreferrer'
            );
          }
        }}
        title="Having trouble? Contact via Gmail"
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-lg transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
      >
        <Mail className="h-4 w-4 text-red-600" />
        <span>Having trouble? Contact us</span>
      </a>
    </main>
  );
}


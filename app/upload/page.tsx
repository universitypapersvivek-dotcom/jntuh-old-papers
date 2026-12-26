'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, UploadCloud } from 'lucide-react';
import { supabase } from '@/lib/supabase';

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

const EXAM_TYPES = [
  'All-in-One(Mid + Sem)',
  'End-Sem',
  'Mid-1',
  'Mid-2',
  'Supplementary',
  'Syllabus',
];

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [branch, setBranch] = useState('Common (All Branches)');
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [examYear, setExamYear] = useState('2026');
  const [examType, setExamType] = useState('All-in-One(Mid + Sem)');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isSyllabus = examType === 'Syllabus';

  function handleYearChange(selectedYear: string) {
    setYear(selectedYear);
    setSemester('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!year) {
      setErrorMsg('Please select a Year.');
      return;
    }
    if (!semester) {
      setErrorMsg('Please select a Semester.');
      return;
    }
    if (!isSyllabus && !subjectCode.trim()) {
      setErrorMsg('Please enter a Subject Code.');
      return;
    }
    if (!subjectName.trim()) {
      setErrorMsg(
        isSyllabus
          ? 'Please enter a Syllabus Name.'
          : 'Please enter a Subject Name.'
      );
      return;
    }
    if (!file) {
      setErrorMsg('Please select a PDF file.');
      return;
    }
    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setErrorMsg('Only PDF files are accepted.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File must be under 5 MB. Please compress the PDF first.');
      return;
    }

    setSubmitting(true);

    try {
      const trimmedCode = subjectCode.trim().toUpperCase();
      const finalCode = trimmedCode || (isSyllabus ? 'SYLLABUS' : '');
      const safeFileCode = finalCode.replace(/[^A-Z0-9]/g, '') || 'PAPER';
      const safeFileType = examType.replace(/[^A-Za-z0-9]/g, '') || 'PDF';
      const fileName = `${safeFileCode}_${examYear}_${safeFileType}_${Date.now()}.pdf`;

      const { error: uploadError } = await supabase.storage
        .from('papers')
        .upload(fileName, file, { contentType: 'application/pdf' });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('papers')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('papers').insert({
        branch,
        regulation: year,
        semester: Number(semester),
        subject_code: finalCode,
        subject_name: subjectName.trim(),
        exam_year: Number(examYear),
        exam_type: examType,
        file_url: urlData.publicUrl,
        status: 'pending',
      });

      if (dbError) throw dbError;

      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch,
          regulation: year,
          semester,
          subject_code: finalCode,
          subject_name: subjectName.trim(),
          exam_year: examYear,
          exam_type: examType,
          file_url: urlData.publicUrl,
        }),
      }).catch(() => {});

      setSubmitted(true);
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Upload failed. Please try again.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to JNTUH Old Papers
        </Link>

        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="JNTUH Old Papers"
              className="h-10 w-10 rounded-full border border-slate-200 object-contain p-0.5"
            />
            <div>
              <h1 className="text-xl font-bold text-[#1b365d]">
                Upload Question / Syllabus Paper
              </h1>
              <p className="text-xs text-slate-500">
                Submitted question papers and syllabus typically appear on JNTUH Old Papers once verified.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="mt-6 rounded-lg bg-emerald-50 p-6 text-center text-emerald-900">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h2 className="mt-2 text-lg font-semibold">
                Thank you for contributing!
              </h2>
              <p className="mt-1 text-sm text-emerald-700">
                Your PDF has been queued for review and should go live shortly.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFile(null);
                  setYear('');
                  setSemester('');
                  setSubjectCode('');
                  setSubjectName('');
                }}
                className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Upload Another Paper / Syllabus
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {errorMsg && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Year
                  </label>
                  <select
                    required
                    value={year}
                    onChange={(e) => handleYearChange(e.target.value)}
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
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    disabled={!year}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="" disabled>
                      {year ? 'Select Semester' : 'Select Year First'}
                    </option>
                    <option value="1">1st Semester</option>
                    <option value="2">2nd Semester</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    {isSyllabus
                      ? 'Regulation / Code (Optional)'
                      : 'Subject Code'}
                  </label>
                  <input
                    type="text"
                    required={!isSyllabus}
                    placeholder={
                      isSyllabus ? 'e.g., R22 SYLLABUS' : 'e.g., MA101BS'
                    }
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    {isSyllabus ? 'Syllabus Name / Details' : 'Subject Name'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      isSyllabus
                        ? 'e.g., CSE 1-1 Full Syllabus'
                        : 'e.g., Matrices and Calculus'
                    }
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    {isSyllabus ? 'Regulation / Year' : 'Exam Year'}
                  </label>
                  <input
                    type="number"
                    required
                    min="2015"
                    max="2030"
                    value={examYear}
                    onChange={(e) => setExamYear(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Paper / Exam Type
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#1b365d] focus:outline-none"
                  >
                    {EXAM_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  PDF File (Max 5 MB)
                </label>
                <label className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-5 hover:border-[#1b365d]">
                  <UploadCloud className="h-7 w-7 text-[#1b365d]" />
                  <span className="mt-1.5 text-sm font-medium text-slate-700">
                    {file ? file.name : 'Click to select PDF'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#1b365d] py-2.5 text-sm font-semibold text-white transition hover:bg-[#142947] disabled:opacity-50"
              >
                {submitting
                  ? 'Uploading PDF...'
                  : 'Submit Question / Syllabus Paper'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

'use client'

import QuestionMedia from '@/components/QuestionMedia'
import React, { useEffect, useState, useMemo, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Icons } from '@/components/admin/Icons'
import { ExamForgeLogo } from '@/components/brand'
import { CardsGridSkeleton } from '@/app/components/Shimmer'
import type { BookmarkedQuestion } from '@/components/student/BookmarkModal'
import { encryptUrlPayload, decryptUrlPayload } from '@/lib/urlCrypto'

interface SubjectSummary {
  id: string
  name: string
  code: string
  bookmarkCount: number
}

function BookmarksPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const initialSubject = useMemo(() => {
    const dec = decryptUrlPayload<{ subject?: string }>(searchParams.get('p'))
    return dec?.subject || searchParams.get('subject') || 'all'
  }, [searchParams])

  const [student, setStudent] = useState<any>(null)
  const [subjects, setSubjects] = useState<any[]>([])
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & View State
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject)
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [langMode, setLangMode] = useState<'both' | 'hi' | 'en'>('both')
  const [expandedSolutions, setExpandedSolutions] = useState<Record<number, boolean>>({})
  const [allExpanded, setAllExpanded] = useState(false)

  // Note editing
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null)
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)

  useEffect(() => {
    let cancelled = false

    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const [resProfile, resSubjects] = await Promise.all([
          fetch('/api/student/profile').then((r) => r.json()),
          fetch('/api/student/subjects').then((r) => r.json()),
        ])

        if (cancelled) return

        if (resProfile.code === 'UNAUTHENTICATED' || !resProfile.success || !resProfile.student) {
          router.push('/login?redirect=/bookmarks')
          return
        }

        const activeStudent = resProfile.student
        setStudent(activeStudent)

        if (resSubjects.success && Array.isArray(resSubjects.subjects)) {
          setSubjects(resSubjects.subjects)
        }

        const resBookmarks = await fetch(`/api/student/bookmarks?student_id=${activeStudent.id}`).then((r) =>
          r.json()
        )
        if (cancelled) return

        if (resBookmarks.success) {
          setBookmarks(resBookmarks.bookmarks || [])
        } else {
          setError(resBookmarks.error || 'Failed to load bookmarks')
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || 'Network error while loading bookmarks')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()
    return () => {
      cancelled = true
    }
  }, [router])

  // Compute subject-wise bookmark counts across all subjects + any extra subjects in bookmarks
  const subjectSummaries: SubjectSummary[] = useMemo(() => {
    const countsById: Record<string, number> = {}
    const namesById: Record<string, { name: string; code: string }> = {}

    subjects.forEach((s) => {
      const idStr = String(s.id)
      countsById[idStr] = 0
      namesById[idStr] = { name: s.name, code: s.code || '' }
    })

    bookmarks.forEach((b) => {
      const idStr = b.subject_id ? String(b.subject_id) : 'other'
      countsById[idStr] = (countsById[idStr] || 0) + 1
      if (!namesById[idStr]) {
        namesById[idStr] = {
          name: b.subject_name || 'Other',
          code: b.subject_code || 'GEN',
        }
      }
    })

    return Object.keys(namesById).map((id) => ({
      id,
      name: namesById[id].name,
      code: namesById[id].code,
      bookmarkCount: countsById[id] || 0,
    }))
  }, [subjects, bookmarks])

  const subjectsWithBookmarksCount = useMemo(
    () => subjectSummaries.filter((s) => s.bookmarkCount > 0).length,
    [subjectSummaries]
  )

  // Filtered bookmarks
  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      if (selectedSubject !== 'all') {
        const subId = b.subject_id ? String(b.subject_id) : 'other'
        if (subId !== selectedSubject) return false
      }

      if (selectedDifficulty !== 'all') {
        const diff = (b.difficulty || 'medium').toLowerCase()
        const normalizedDiff = diff === 'low' ? 'easy' : diff === 'high' ? 'hard' : diff
        if (normalizedDiff !== selectedDifficulty) return false
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const textEn = (b.question_text || '').toLowerCase()
        const textHi = (b.question_text_hi || '').toLowerCase()
        const topic = (b.topic_name || '').toLowerCase()
        const note = (b.note || '').toLowerCase()
        if (
          !textEn.includes(q) &&
          !textHi.includes(q) &&
          !topic.includes(q) &&
          !note.includes(q)
        ) {
          return false
        }
      }

      return true
    })
  }, [bookmarks, selectedSubject, selectedDifficulty, searchQuery])

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [selectedSubject, selectedDifficulty, searchQuery, pageSize])

  const totalItems = filteredBookmarks.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedBookmarks = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredBookmarks.slice(start, start + pageSize)
  }, [filteredBookmarks, safePage, pageSize])

  const handleSelectSubject = (id: string) => {
    setSelectedSubject(id)
    const token = encryptUrlPayload({ subject: id })
    const url = id === 'all' ? '/bookmarks' : `/bookmarks?p=${encodeURIComponent(token)}`
    router.replace(url, { scroll: false })
  }

  const handleRemoveBookmark = async (questionId: number) => {
    if (!student?.id) return
    setBookmarks((prev) => prev.filter((b) => b.question_id !== questionId))
    try {
      await fetch('/api/student/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: student.id,
          question_id: questionId,
          action: 'remove',
        }),
      })
    } catch (err) {
      console.error('Failed to remove bookmark:', err)
    }
  }

  const handleSaveNote = async (questionId: number) => {
    if (!student?.id) return
    setSavingNote(true)
    try {
      await fetch('/api/student/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: student.id,
          question_id: questionId,
          note: noteText.trim() || null,
          action: 'add',
        }),
      })
      setBookmarks((prev) =>
        prev.map((b) =>
          b.question_id === questionId ? { ...b, note: noteText.trim() || null } : b
        )
      )
      setEditingNoteId(null)
    } catch (err) {
      console.error('Failed to save note:', err)
    } finally {
      setSavingNote(false)
    }
  }

  const toggleExplanation = (questionId: number) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }))
  }

  const handleToggleAllSolutions = () => {
    const nextState = !allExpanded
    setAllExpanded(nextState)
    const map: Record<number, boolean> = {}
    paginatedBookmarks.forEach((b) => {
      map[b.question_id] = nextState
    })
    setExpandedSolutions(map)
  }

  // Generate compact page numbers with ellipsis
  const pageNumbers = useMemo(() => {
    const pages: Array<number | 'ellipsis'> = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
      return pages
    }
    pages.push(1)
    if (safePage > 3) pages.push('ellipsis')
    const start = Math.max(2, safePage - 1)
    const end = Math.min(totalPages - 1, safePage + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (safePage < totalPages - 2) pages.push('ellipsis')
    pages.push(totalPages)
    return pages
  }, [totalPages, safePage])

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endItem = Math.min(safePage * pageSize, totalItems)

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#FAFAFA] flex flex-col font-sans pt-20">
      {/* Main Content */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6 flex-1">
        {/* Page Title & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#262626] pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#71717A] mb-1">
              <Link href="/practice" className="hover:text-white transition-colors">Practice Hub</Link>
              <span>/</span>
              <span className="text-[#FAFAFA]">Saved Bookmarks</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-tight flex items-center gap-2.5">
              <span>🔖 Saved Bookmarks</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-black text-xs font-mono font-black">
                {bookmarks.length}
              </span>
            </h1>
            <p className="text-xs text-[#737373] font-mono mt-0.5">
              Subject-wise Revision Vault (सहेजे गए प्रश्न)
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Language Switch */}
            <div className="flex items-center rounded-xl bg-[#1C1C1C] p-0.5 border border-[#303030]">
              <button
                type="button"
                onClick={() => setLangMode('both')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  langMode === 'both' ? 'bg-white text-black' : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                दोनों (Both)
              </button>
              <button
                type="button"
                onClick={() => setLangMode('hi')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  langMode === 'hi' ? 'bg-white text-black' : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLangMode('en')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  langMode === 'en' ? 'bg-white text-black' : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            <Link
              href="/practice"
              className="px-3.5 py-1.5 rounded-xl bg-[#1C1C1C] hover:bg-[#262626] border border-[#303030] text-xs font-bold text-white transition-colors"
            >
              ← Back to Practice
            </Link>
          </div>
        </div>
        {/* Subject-Wise Summary Cards */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <Icons.Subjects size={16} className="text-amber-400" />
                <span>Subject-Wise Bookmarks</span>
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                {subjectsWithBookmarksCount} of {subjectSummaries.length} subjects have saved bookmarks
              </p>
            </div>

            {/* Mobile Language Switch */}
            <div className="flex md:hidden items-center rounded-xl bg-[#1C1C1C] p-0.5 border border-[#303030] self-start">
              {(['both', 'hi', 'en'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLangMode(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    langMode === mode ? 'bg-white text-black' : 'text-[#A1A1AA]'
                  }`}
                >
                  {mode === 'both' ? 'Both' : mode === 'hi' ? 'हिंदी' : 'EN'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* All Subjects Card */}
            <button
              type="button"
              onClick={() => handleSelectSubject('all')}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                selectedSubject === 'all'
                  ? 'bg-white text-black border-white shadow-md'
                  : 'bg-[#141414] text-[#FAFAFA] border-[#262626] hover:border-[#3F3F46] hover:bg-[#191919]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                    selectedSubject === 'all'
                      ? 'bg-black/10 text-black'
                      : 'bg-[#202020] text-[#A1A1AA]'
                  }`}
                >
                  ALL
                </span>
                <span
                  className={`text-lg font-black font-mono ${
                    selectedSubject === 'all' ? 'text-black' : 'text-amber-400'
                  }`}
                >
                  {bookmarks.length}
                </span>
              </div>
              <div className="text-xs font-bold leading-snug">All Subjects</div>
            </button>

            {/* Individual Subject Cards */}
            {subjectSummaries.map((sub) => {
              const isSelected = selectedSubject === sub.id
              const hasBookmarks = sub.bookmarkCount > 0

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubject(sub.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-white text-black border-white shadow-md'
                      : hasBookmarks
                      ? 'bg-[#141414] text-[#FAFAFA] border-[#2C2C2C] hover:border-amber-500/50 hover:bg-[#191919]'
                      : 'bg-[#101010] text-[#71717A] border-[#1F1F1F] hover:border-[#2E2E2E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-black/10 text-black'
                          : hasBookmarks
                          ? 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
                          : 'bg-[#1A1A1A] text-[#52525B]'
                      }`}
                    >
                      {sub.code || 'SUB'}
                    </span>
                    <span
                      className={`text-lg font-black font-mono ${
                        isSelected
                          ? 'text-black'
                          : hasBookmarks
                          ? 'text-emerald-400'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {sub.bookmarkCount}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold leading-snug line-clamp-1">{sub.name}</div>
                    <div
                      className={`text-[10px] font-mono ${
                        isSelected
                          ? 'text-black/70'
                          : hasBookmarks
                          ? 'text-emerald-400/80'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {hasBookmarks ? `${sub.bookmarkCount} saved` : 'No bookmarks'}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Search, Difficulty, Page Size & Bulk Actions */}
        <section className="bg-[#141414] border border-[#262626] rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Icons.Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search question (EN/HI), topic, or your saved note..."
              className="w-full bg-[#1C1C1C] border border-[#2E2E2E] rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Difficulty Filter */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden"
            >
              <option value="all">All Difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            {/* Page Size */}
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-hidden"
            >
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>

            {/* Expand/Collapse Solutions */}
            {paginatedBookmarks.length > 0 && (
              <button
                type="button"
                onClick={handleToggleAllSolutions}
                className="px-3 py-2 rounded-xl bg-[#1C1C1C] hover:bg-[#252525] border border-[#2E2E2E] text-xs font-semibold text-[#E4E4E7] transition-colors cursor-pointer"
              >
                {allExpanded ? 'Hide Solutions' : 'Show All Solutions'}
              </button>
            )}
          </div>
        </section>

        {/* Top Pagination Status */}
        {!loading && totalItems > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-[#A1A1AA] px-1">
            <span>
              Showing <strong className="text-white">{startItem}–{endItem}</strong> of{' '}
              <strong className="text-white">{totalItems}</strong> bookmarked questions
            </span>
            <span>
              Page <strong className="text-white">{safePage}</strong> of{' '}
              <strong className="text-white">{totalPages}</strong>
            </span>
          </div>
        )}

        {/* Bookmarks List */}
        {loading ? (
          <CardsGridSkeleton count={4} />
        ) : error ? (
          <div className="p-8 rounded-2xl bg-red-950/30 border border-red-800/50 text-center space-y-2">
            <p className="text-sm font-bold text-red-300">{error}</p>
          </div>
        ) : totalItems === 0 ? (
          <div className="p-12 rounded-2xl bg-[#141414] border border-[#262626] text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#1C1C1C] border border-[#2C2C2C] flex items-center justify-center mx-auto text-[#71717A]">
              <Icons.Bookmark size={24} />
            </div>
            <h3 className="text-base font-bold text-white">
              {bookmarks.length === 0
                ? 'No Bookmarked Questions Yet'
                : 'No Bookmarks Match Your Filter'}
            </h3>
            <p className="text-xs text-[#A1A1AA] max-w-md mx-auto">
              {bookmarks.length === 0
                ? 'While taking a practice test or reviewing results, click the Bookmark icon on any question to save it here for subject-wise revision.'
                : 'Try selecting a different subject or clearing your search filter.'}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              {bookmarks.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    handleSelectSubject('all')
                    setSelectedDifficulty('all')
                    setSearchQuery('')
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
              <Link
                href="/practice"
                className="px-4 py-2 rounded-xl bg-[#1C1C1C] hover:bg-[#262626] text-white border border-[#333] text-xs font-bold transition-colors"
              >
                Go to Practice Tests
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedBookmarks.map((b, idx) => {
              const globalNum = (safePage - 1) * pageSize + idx + 1
              const isExpanded = Boolean(expandedSolutions[b.question_id])
              const isEditing = editingNoteId === b.question_id

              return (
                <article
                  key={b.question_id}
                  className="bg-[#141414] border border-[#262626] rounded-2xl p-4 sm:p-6 space-y-4 hover:border-[#3A3A3A] transition-colors"
                >
                  {/* Card Meta Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#222222]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-lg bg-white text-black font-mono font-black text-xs">
                        #{globalNum}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-950/60 text-blue-300 border border-blue-800/50 text-[11px] font-bold">
                        {b.subject_name || 'General'}
                      </span>
                      {b.topic_name && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#1E1E1E] text-[#A1A1AA] border border-[#2E2E2E] text-[11px] font-mono">
                          {b.topic_name}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-lg bg-[#1A1A1A] text-[#71717A] border border-[#262626] text-[10px] font-mono uppercase">
                        {b.difficulty || 'medium'}
                      </span>
                      {(b.last_asked_in || b.last_asked_date) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-950/60 text-amber-300 border border-amber-700/50 text-[10px] font-mono font-bold">
                          <span>🏛️</span>
                          <span>
                            {b.last_asked_in || 'PYQ'}
                            {b.last_asked_date ? ` (${b.last_asked_date})` : ''}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <span className="text-[10px] font-mono text-[#71717A]">
                        Saved {new Date(b.bookmarked_at).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBookmark(b.question_id)}
                        className="px-2.5 py-1 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/40 text-[11px] font-semibold transition-colors cursor-pointer"
                        title="Remove from bookmarks"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Question Text */}
                  <div className="space-y-2">
                    {(langMode === 'both' || langMode === 'en') && b.question_text && (
                      <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                        {b.question_text}
                      </p>
                    )}
                    {(langMode === 'both' || langMode === 'hi') && b.question_text_hi && (
                      <p className="text-sm sm:text-base font-medium text-[#D4D4D8] leading-relaxed">
                        {b.question_text_hi}
                      </p>
                    )}
                    <QuestionMedia media={(b as any).question_media} />
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(b.options || []).map((opt) => (
                      <div
                        key={opt.key}
                        className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                          opt.is_correct
                            ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-200 font-semibold'
                            : 'bg-[#191919] border-[#262626] text-[#A1A1AA]'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            opt.is_correct
                              ? 'bg-emerald-500 text-black'
                              : 'bg-[#262626] text-[#A1A1AA]'
                          }`}
                        >
                          {opt.key}
                        </span>
                        <div className="space-y-0.5 flex-1">
                          {(langMode === 'both' || langMode === 'en') && opt.text && (
                            <div>{opt.text}</div>
                          )}
                          {(langMode === 'both' || langMode === 'hi') &&
                            opt.text_hi &&
                            opt.text_hi !== opt.text && (
                              <div className="text-xs opacity-90">{opt.text_hi}</div>
                            )}
                        </div>
                        {opt.is_correct && (
                          <span className="text-emerald-400 font-bold text-xs shrink-0">✓</span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Personal Note Section */}
                  <div className="bg-[#181818] border border-[#262626] rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                        📝 Personal Revision Note
                      </span>
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(b.question_id)
                            setNoteText(b.note || '')
                          }}
                          className="text-[11px] text-[#A1A1AA] hover:text-white underline underline-offset-4 cursor-pointer"
                        >
                          {b.note ? 'Edit Note' : '+ Add Note'}
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Write a quick trick, formula, or reminder..."
                          className="w-full bg-[#111111] border border-[#333] rounded-lg p-2.5 text-xs text-white focus:outline-hidden focus:border-amber-500"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingNote}
                            onClick={() => handleSaveNote(b.question_id)}
                            className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {savingNote ? 'Saving...' : 'Save Note'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="px-3 py-1 rounded-lg bg-[#262626] text-[#A1A1AA] hover:text-white text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : b.note ? (
                      <p className="text-xs text-[#E4E4E7] whitespace-pre-wrap">{b.note}</p>
                    ) : (
                      <p className="text-[11px] text-[#71717A] italic">No personal note added.</p>
                    )}
                  </div>

                  {/* Solution / Explanation Toggle */}
                  {(b.explanation || b.explanation_hi) && (
                    <div>
                      <button
                        type="button"
                        onClick={() => toggleExplanation(b.question_id)}
                        className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{isExpanded ? '▲ Hide Explanation' : '▼ View Explanation'}</span>
                      </button>

                      {isExpanded && (
                        <div className="mt-2.5 p-3.5 rounded-xl bg-blue-950/20 border border-blue-900/40 space-y-1.5 text-xs text-[#D4D4D8] leading-relaxed">
                          {(langMode === 'both' || langMode === 'en') && b.explanation && (
                            <p>{b.explanation}</p>
                          )}
                          {(langMode === 'both' || langMode === 'hi') && b.explanation_hi && (
                            <p className="text-blue-200/90">{b.explanation_hi}</p>
                          )}
                          <QuestionMedia media={(b as any).explanation_media} className="pt-1.5" />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}

        {/* Bottom Pagination Controls */}
        {!loading && totalPages > 1 && (
          <nav
            aria-label="Bookmarks Pagination"
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#242424]"
          >
            <div className="text-xs font-mono text-[#A1A1AA]">
              Showing <strong className="text-white">{startItem}–{endItem}</strong> of{' '}
              <strong className="text-white">{totalItems}</strong>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setCurrentPage(safePage - 1)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="px-3 py-1.5 rounded-xl bg-[#181818] hover:bg-[#242424] disabled:opacity-40 disabled:cursor-not-allowed border border-[#2E2E2E] text-xs font-bold text-white cursor-pointer"
              >
                ← Prev
              </button>

              {pageNumbers.map((p, i) =>
                p === 'ellipsis' ? (
                  <span key={`e-${i}`} className="px-2 text-xs text-[#71717A] font-mono">
                    ...
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setCurrentPage(p)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className={`w-8 h-8 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
                      p === safePage
                        ? 'bg-white text-black border-white shadow-xs'
                        : 'bg-[#181818] text-[#A1A1AA] hover:text-white border-[#2E2E2E]'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setCurrentPage(safePage + 1)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="px-3 py-1.5 rounded-xl bg-[#181818] hover:bg-[#242424] disabled:opacity-40 disabled:cursor-not-allowed border border-[#2E2E2E] text-xs font-bold text-white cursor-pointer"
              >
                Next →
              </button>
            </div>
          </nav>
        )}
      </main>
    </div>
  )
}

export default function BookmarksPage() {
  return (
    <Suspense fallback={<CardsGridSkeleton count={4} />}>
      <BookmarksPageContent />
    </Suspense>
  )
}

'use client'

import React, { useEffect, useMemo, useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Icons } from '@/components/admin/Icons'
import { encodeUrlId } from '@/lib/urlCrypto'
import { CardsGridSkeleton } from '@/app/components/Shimmer'

interface AttemptItem {
  id: number
  student_id: number
  assessment_id: number
  status: string
  total_questions: number
  attempted_questions: number
  correct_answers: number
  incorrect_answers: number
  unanswered_questions: number
  obtained_marks: number
  total_marks: number
  percentage: number
  accuracy: number
  time_taken_seconds: number
  passed: number
  submission_time: string
  created_at: string
  student_name: string
  student_email: string
  assessment_title: string
  duration_minutes: number
  subject_id?: number
  subject_name?: string
  subject_code?: string
  topic_id?: number
  topic_name?: string | null
  difficulty_level?: string
  assessment_type?: string
}

function getMonthKey(att: AttemptItem): string {
  const raw = att.submission_time || att.created_at
  const d = raw ? new Date(raw) : new Date()
  if (Number.isNaN(d.getTime())) return 'Unknown'
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function formatMonthLabel(key: string): string {
  if (!/^\d{4}-\d{2}$/.test(key)) return key
  const [y, m] = key.split('-')
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(Number(sec) || 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${rem}s`
  return `${rem}s`
}

function MyResultsContent() {
  const router = useRouter()
  const [student, setStudent] = useState<any>(null)
  const [attempts, setAttempts] = useState<AttemptItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & Tabs
  const [analysisLevel, setAnalysisLevel] = useState<'all' | 'basic' | 'monthly' | 'advanced'>('all')
  const [selectedMonth, setSelectedMonth] = useState<string>('all')
  const [selectedSubject, setSelectedSubject] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  // Delete state
  const [deleteAttemptId, setDeleteAttemptId] = useState<number | null>(null)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        setLoading(true)
        setError(null)
        const resProfile = await fetch('/api/student/profile').then((r) => r.json())
        if (cancelled) return

        if (resProfile.code === 'UNAUTHENTICATED' || !resProfile.success || !resProfile.student) {
          router.push('/login?redirect=/my-results')
          return
        }

        setStudent(resProfile.student)
        const resAtt = await fetch(`/api/student/attempts?student_id=${resProfile.student.id}`).then((r) =>
          r.json()
        )
        if (cancelled) return

        if (resAtt.success) {
          setAttempts(resAtt.attempts || [])
        } else {
          setError(resAtt.error || 'Failed to load test results')
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Network error while loading results')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [router])

  const handleDeleteAttempt = async (attemptId: number) => {
    if (!deletePassword.trim()) {
      setDeleteError('Please enter your student password to delete this attempt.')
      return
    }
    try {
      setDeleting(true)
      setDeleteError(null)
      const res = await fetch(`/api/student/attempts/${attemptId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_password: deletePassword }),
      })
      const json = await res.json()
      if (json.success) {
        setAttempts((prev) => prev.filter((a) => a.id !== attemptId))
        setDeleteAttemptId(null)
        setDeletePassword('')
      } else {
        setDeleteError(json.error || 'Failed to delete attempt')
      }
    } catch {
      setDeleteError('Network error while deleting attempt')
    } finally {
      setDeleting(false)
    }
  }

  // Filter option lists
  const availableMonths = useMemo(() => {
    const set = new Set<string>()
    attempts.forEach((a) => set.add(getMonthKey(a)))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [attempts])

  const availableSubjects = useMemo(() => {
    const map = new Map<string, string>()
    attempts.forEach((a) => {
      const name = a.subject_name || 'General'
      map.set(name, name)
    })
    return Array.from(map.values()).sort()
  }, [attempts])

  // Filtered attempts
  const filteredAttempts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return attempts.filter((a) => {
      if (selectedMonth !== 'all' && getMonthKey(a) !== selectedMonth) return false
      const subName = a.subject_name || 'General'
      if (selectedSubject !== 'all' && subName !== selectedSubject) return false
      const diff = (a.difficulty_level || 'medium').toLowerCase()
      if (selectedDifficulty !== 'all' && diff !== selectedDifficulty) return false
      if (q && !a.assessment_title.toLowerCase().includes(q) && !subName.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [attempts, selectedMonth, selectedSubject, selectedDifficulty, searchQuery])

  useEffect(() => {
    setPage(1)
  }, [selectedMonth, selectedSubject, selectedDifficulty, searchQuery])

  // Basic KPIs
  const stats = useMemo(() => {
    const n = filteredAttempts.length
    if (n === 0) {
      return {
        total: 0,
        avgPct: 0,
        avgAccuracy: 0,
        passRate: 0,
        passedCount: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        totalUnanswered: 0,
        totalTime: 0,
        bestPct: 0,
        avgSecPerQ: 0,
      }
    }

    let sumPct = 0
    let sumAcc = 0
    let passedCount = 0
    let totalQuestions = 0
    let totalCorrect = 0
    let totalIncorrect = 0
    let totalUnanswered = 0
    let totalTime = 0
    let bestPct = 0
    let totalAttempted = 0

    for (const a of filteredAttempts) {
      const pct = Number(a.percentage) || 0
      sumPct += pct
      sumAcc += Number(a.accuracy) || 0
      if (a.passed) passedCount++
      if (pct > bestPct) bestPct = pct
      totalQuestions += Number(a.total_questions) || 0
      totalCorrect += Number(a.correct_answers) || 0
      totalIncorrect += Number(a.incorrect_answers) || 0
      totalUnanswered += Number(a.unanswered_questions) || 0
      totalAttempted += Number(a.attempted_questions) || 0
      totalTime += Number(a.time_taken_seconds) || 0
    }

    return {
      total: n,
      avgPct: sumPct / n,
      avgAccuracy: sumAcc / n,
      passRate: (passedCount / n) * 100,
      passedCount,
      totalQuestions,
      totalCorrect,
      totalIncorrect,
      totalUnanswered,
      totalTime,
      bestPct,
      avgSecPerQ: totalAttempted > 0 ? totalTime / totalAttempted : 0,
    }
  }, [filteredAttempts])

  // Monthly Overall + Subject + Difficulty Aggregation
  const monthlyData = useMemo(() => {
    const map = new Map<
      string,
      {
        monthKey: string
        label: string
        count: number
        sumPct: number
        sumAcc: number
        passed: number
        subjects: Map<string, { name: string; count: number; sumPct: number; obtained: number; totalMarks: number }>
        difficulties: {
          easy: { count: number; sumPct: number; sumAcc: number; obtained: number; totalMarks: number }
          medium: { count: number; sumPct: number; sumAcc: number; obtained: number; totalMarks: number }
          hard: { count: number; sumPct: number; sumAcc: number; obtained: number; totalMarks: number }
        }
      }
    >()

    for (const a of filteredAttempts) {
      const key = getMonthKey(a)
      let entry = map.get(key)
      if (!entry) {
        entry = {
          monthKey: key,
          label: formatMonthLabel(key),
          count: 0,
          sumPct: 0,
          sumAcc: 0,
          passed: 0,
          subjects: new Map(),
          difficulties: {
            easy: { count: 0, sumPct: 0, sumAcc: 0, obtained: 0, totalMarks: 0 },
            medium: { count: 0, sumPct: 0, sumAcc: 0, obtained: 0, totalMarks: 0 },
            hard: { count: 0, sumPct: 0, sumAcc: 0, obtained: 0, totalMarks: 0 },
          },
        }
        map.set(key, entry)
      }

      const pct = Number(a.percentage) || 0
      const acc = Number(a.accuracy) || 0
      const obt = Number(a.obtained_marks) || 0
      const tot = Number(a.total_marks) || 0

      entry.count++
      entry.sumPct += pct
      entry.sumAcc += acc
      if (a.passed) entry.passed++

      const subName = a.subject_name || 'General'
      const subEntry = entry.subjects.get(subName) || {
        name: subName,
        count: 0,
        sumPct: 0,
        obtained: 0,
        totalMarks: 0,
      }
      subEntry.count++
      subEntry.sumPct += pct
      subEntry.obtained += obt
      subEntry.totalMarks += tot
      entry.subjects.set(subName, subEntry)

      const diffRaw = (a.difficulty_level || 'medium').toLowerCase()
      const diffKey: 'easy' | 'medium' | 'hard' =
        diffRaw === 'easy' || diffRaw === 'hard' ? diffRaw : 'medium'
      entry.difficulties[diffKey].count++
      entry.difficulties[diffKey].sumPct += pct
      entry.difficulties[diffKey].sumAcc += acc
      entry.difficulties[diffKey].obtained += obt
      entry.difficulties[diffKey].totalMarks += tot
    }

    return Array.from(map.values())
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .map((m) => ({
        ...m,
        avgPct: m.count > 0 ? m.sumPct / m.count : 0,
        avgAcc: m.count > 0 ? m.sumAcc / m.count : 0,
        subjectList: Array.from(m.subjects.values()).map((s) => ({
          ...s,
          avgPct: s.count > 0 ? s.sumPct / s.count : 0,
        })),
      }))
  }, [filteredAttempts])

  // Subject Mastery Ranking (Advanced)
  const subjectMastery = useMemo(() => {
    const map = new Map<
      string,
      { name: string; count: number; sumPct: number; sumAcc: number; passed: number; best: number }
    >()
    for (const a of filteredAttempts) {
      const name = a.subject_name || 'General'
      const cur = map.get(name) || { name, count: 0, sumPct: 0, sumAcc: 0, passed: 0, best: 0 }
      const pct = Number(a.percentage) || 0
      cur.count++
      cur.sumPct += pct
      cur.sumAcc += Number(a.accuracy) || 0
      if (a.passed) cur.passed++
      if (pct > cur.best) cur.best = pct
      map.set(name, cur)
    }
    return Array.from(map.values())
      .map((s) => ({
        ...s,
        avgPct: s.sumPct / s.count,
        avgAcc: s.sumAcc / s.count,
        passRate: (s.passed / s.count) * 100,
      }))
      .sort((a, b) => b.avgPct - a.avgPct)
  }, [filteredAttempts])

  // Difficulty Readiness (Advanced)
  const difficultyBreakdown = useMemo(() => {
    const tiers: Record<'easy' | 'medium' | 'hard', { count: number; sumPct: number; sumAcc: number; passed: number }> = {
      easy: { count: 0, sumPct: 0, sumAcc: 0, passed: 0 },
      medium: { count: 0, sumPct: 0, sumAcc: 0, passed: 0 },
      hard: { count: 0, sumPct: 0, sumAcc: 0, passed: 0 },
    }
    for (const a of filteredAttempts) {
      const raw = (a.difficulty_level || 'medium').toLowerCase()
      const k: 'easy' | 'medium' | 'hard' = raw === 'easy' || raw === 'hard' ? raw : 'medium'
      tiers[k].count++
      tiers[k].sumPct += Number(a.percentage) || 0
      tiers[k].sumAcc += Number(a.accuracy) || 0
      if (a.passed) tiers[k].passed++
    }
    return (['easy', 'medium', 'hard'] as const).map((level) => ({
      level,
      count: tiers[level].count,
      avgPct: tiers[level].count > 0 ? tiers[level].sumPct / tiers[level].count : 0,
      avgAcc: tiers[level].count > 0 ? tiers[level].sumAcc / tiers[level].count : 0,
      passRate: tiers[level].count > 0 ? (tiers[level].passed / tiers[level].count) * 100 : 0,
    }))
  }, [filteredAttempts])

  // Trend Insight (Recent 3 vs Overall)
  const recentTrend = useMemo(() => {
    if (filteredAttempts.length < 2) return null
    const recent = filteredAttempts.slice(0, Math.min(3, filteredAttempts.length))
    const recentAvg = recent.reduce((acc, a) => acc + (Number(a.percentage) || 0), 0) / recent.length
    const delta = recentAvg - stats.avgPct
    return { recentAvg, delta }
  }, [filteredAttempts, stats.avgPct])

  const totalPages = Math.max(1, Math.ceil(filteredAttempts.length / PAGE_SIZE))
  const paginatedAttempts = filteredAttempts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] p-6 max-w-7xl mx-auto">
        <CardsGridSkeleton count={6} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#262626] pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#71717A] mb-1">
              <Link href="/practice" className="hover:text-white transition-colors">Practice Hub</Link>
              <span>/</span>
              <span className="text-[#FAFAFA]">Analytics &amp; My Results</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <span>📊 Student Performance &amp; Analytics</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              {student?.full_name ? `${student.full_name} • ` : ''}
              Basic to Advanced analysis across Months, Subjects, and Difficulty Levels.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/practice"
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
            >
              + Take Practice Test
            </Link>
            <Link
              href="/bookmarks"
              className="px-3.5 py-2 rounded-xl bg-[#181818] hover:bg-[#222] text-[#FAFAFA] border border-[#2E2E2E] text-xs font-semibold transition-colors"
            >
              🔖 Bookmarks
            </Link>
            <Link
              href="/study"
              className="px-3.5 py-2 rounded-xl bg-[#181818] hover:bg-[#222] text-[#FAFAFA] border border-[#2E2E2E] text-xs font-semibold transition-colors"
            >
              📘 Study Notes
            </Link>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-950/30 border border-red-800/40 text-red-300 text-xs">
            {error}
          </div>
        )}

        {/* Analysis Level Tabs + Filters */}
        <div className="bg-[#121212] rounded-2xl border border-[#262626] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: '🌐 Full Dashboard' },
                { id: 'basic', label: '1️⃣ Basic Overview' },
                { id: 'monthly', label: '2️⃣ Month × Subject × Difficulty' },
                { id: 'advanced', label: '3️⃣ Advanced Diagnostics' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAnalysisLevel(t.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    analysisLevel === t.id
                      ? 'bg-white text-black'
                      : 'bg-[#1A1A1A] text-[#A1A1AA] hover:text-white border border-[#2A2A2A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-[#71717A]">
              Showing <span className="text-white font-bold">{filteredAttempts.length}</span> of {attempts.length} attempts
            </div>
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-[#1A1A1A] border border-[#2C2C2C] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">📅 All Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-[#1A1A1A] border border-[#2C2C2C] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">📚 All Subjects</option>
              {availableSubjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-[#1A1A1A] border border-[#2C2C2C] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-blue-500"
            >
              <option value="all">🎯 All Difficulty Levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <div className="relative">
              <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search test title..."
                className="w-full bg-[#1A1A1A] border border-[#2C2C2C] rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#71717A] focus:outline-hidden focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <div className="bg-[#121212] rounded-2xl border border-[#262626] p-12 text-center space-y-3">
            <div className="text-3xl">📭</div>
            <h3 className="text-base font-bold text-white">No Test Attempts Found</h3>
            <p className="text-xs text-[#71717A] max-w-md mx-auto">
              Complete a practice or mock test, or clear your active filters to view your monthly, subject-wise, and difficulty analytics.
            </p>
            <Link
              href="/practice"
              className="inline-block px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Start a Practice Test
            </Link>
          </div>
        ) : (
          <>
            {/* LEVEL 1: BASIC OVERVIEW */}
            {(analysisLevel === 'all' || analysisLevel === 'basic') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#A1A1AA]">
                    1. Basic Performance Overview
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Total Tests</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.total}</div>
                    <div className="text-[11px] text-emerald-400 mt-0.5">{stats.passedCount} passed</div>
                  </div>
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Avg Score</div>
                    <div className="text-2xl font-extrabold text-blue-400 mt-1">{stats.avgPct.toFixed(1)}%</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">Best: {stats.bestPct.toFixed(1)}%</div>
                  </div>
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Avg Accuracy</div>
                    <div className="text-2xl font-extrabold text-emerald-400 mt-1">{stats.avgAccuracy.toFixed(1)}%</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">{stats.totalCorrect} correct</div>
                  </div>
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Pass Rate</div>
                    <div className="text-2xl font-extrabold text-amber-400 mt-1">{stats.passRate.toFixed(0)}%</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">{stats.total - stats.passedCount} failed</div>
                  </div>
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Questions Solved</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.totalQuestions}</div>
                    <div className="text-[11px] text-red-400 mt-0.5">{stats.totalIncorrect} wrong</div>
                  </div>
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4">
                    <div className="text-[11px] text-[#71717A]">Study Test Time</div>
                    <div className="text-2xl font-extrabold text-purple-400 mt-1">{formatDuration(stats.totalTime)}</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">{stats.avgSecPerQ.toFixed(1)}s / Q</div>
                  </div>
                </div>

                {/* Question Answer Distribution Bar */}
                <div className="bg-[#121212] border border-[#262626] rounded-2xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white">Overall Question Response Split</span>
                    <div className="flex items-center gap-4 text-[11px]">
                      <span className="text-emerald-400">● Correct: {stats.totalCorrect}</span>
                      <span className="text-red-400">● Incorrect: {stats.totalIncorrect}</span>
                      <span className="text-zinc-400">● Unanswered: {stats.totalUnanswered}</span>
                    </div>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#1E1E1E] overflow-hidden flex">
                    {stats.totalQuestions > 0 && (
                      <>
                        <div
                          className="bg-emerald-500 h-full"
                          style={{ width: `${(stats.totalCorrect / stats.totalQuestions) * 100}%` }}
                        />
                        <div
                          className="bg-red-500 h-full"
                          style={{ width: `${(stats.totalIncorrect / stats.totalQuestions) * 100}%` }}
                        />
                        <div
                          className="bg-zinc-600 h-full"
                          style={{ width: `${(stats.totalUnanswered / stats.totalQuestions) * 100}%` }}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* LEVEL 2: MONTHLY × SUBJECT × DIFFICULTY GRAPHS */}
            {(analysisLevel === 'all' || analysisLevel === 'monthly') && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#A1A1AA]">
                  2. Month-by-Month, Subject &amp; Difficulty Level Graphs
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Chart A: Monthly Score & Accuracy Bar Chart */}
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-white">Monthly Score &amp; Accuracy Trend</h3>
                        <p className="text-[11px] text-[#71717A]">Avg Score % (Blue) vs Accuracy % (Emerald) per month</p>
                      </div>
                      <span className="text-[11px] font-mono text-[#71717A]">{monthlyData.length} months</span>
                    </div>

                    <div className="space-y-3">
                      {monthlyData.map((m) => (
                        <div key={m.monthKey} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-white">
                              {m.label}{' '}
                              <span className="text-[10px] font-mono text-[#71717A]">({m.count} tests)</span>
                            </span>
                            <span className="font-mono text-[11px]">
                              <span className="text-blue-400">{m.avgPct.toFixed(1)}%</span>
                              <span className="text-[#52525B] mx-1">|</span>
                              <span className="text-emerald-400">{m.avgAcc.toFixed(1)}% acc</span>
                            </span>
                          </div>
                          <div className="space-y-1">
                            <div className="w-full h-2.5 bg-[#1B1B1B] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full transition-all"
                                style={{ width: `${Math.min(100, Math.max(2, m.avgPct))}%` }}
                              />
                            </div>
                            <div className="w-full h-1.5 bg-[#1B1B1B] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full transition-all"
                                style={{ width: `${Math.min(100, Math.max(2, m.avgAcc))}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chart B: Monthly Difficulty Level Breakdown */}
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-white">Monthly Difficulty Level Scoring</h3>
                      <p className="text-[11px] text-[#71717A]">
                        In which month how much you scored in Easy, Medium, and Hard tests
                      </p>
                    </div>

                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {monthlyData.map((m) => (
                        <div key={m.monthKey} className="p-3 rounded-xl bg-[#171717] border border-[#262626] space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white">{m.label}</span>
                            <span className="text-[10px] font-mono text-[#71717A]">{m.count} total</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {(['easy', 'medium', 'hard'] as const).map((lvl) => {
                              const d = m.difficulties[lvl]
                              const avg = d.count > 0 ? d.sumPct / d.count : 0
                              const barColor =
                                lvl === 'easy'
                                  ? 'bg-emerald-500'
                                  : lvl === 'medium'
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              const textColor =
                                lvl === 'easy'
                                  ? 'text-emerald-400'
                                  : lvl === 'medium'
                                  ? 'text-amber-400'
                                  : 'text-rose-400'

                              return (
                                <div key={lvl} className="bg-[#121212] border border-[#242424] rounded-lg p-2 space-y-1">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className={`uppercase font-bold ${textColor}`}>{lvl}</span>
                                    <span className="text-[#71717A] font-mono">{d.count}x</span>
                                  </div>
                                  <div className="text-sm font-extrabold text-white font-mono">
                                    {d.count > 0 ? `${avg.toFixed(0)}%` : '—'}
                                  </div>
                                  <div className="w-full h-1.5 bg-[#1F1F1F] rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${barColor}`}
                                      style={{ width: `${d.count > 0 ? Math.min(100, Math.max(4, avg)) : 0}%` }}
                                    />
                                  </div>
                                  {d.count > 0 && (
                                    <div className="text-[9px] text-[#71717A] font-mono">
                                      {d.obtained.toFixed(1)}/{d.totalMarks.toFixed(0)} marks
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Chart C: Month × Subject Breakdown */}
                <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Month × Subject Performance Breakdown</h3>
                    <p className="text-[11px] text-[#71717A]">
                      In which month, which subject was attempted, tests count, marks, and average score %
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {monthlyData.map((m) => (
                      <div key={m.monthKey} className="p-3.5 rounded-xl bg-[#161616] border border-[#262626] space-y-2.5">
                        <div className="flex items-center justify-between border-b border-[#242424] pb-2">
                          <span className="text-xs font-bold text-white">{m.label}</span>
                          <span className="text-[11px] font-mono text-blue-400">{m.avgPct.toFixed(1)}% avg</span>
                        </div>
                        <div className="space-y-2">
                          {m.subjectList.map((sub) => (
                            <div key={sub.name} className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-[#D4D4D8] font-medium truncate pr-2">
                                  {sub.name} <span className="text-[#71717A] font-mono">({sub.count})</span>
                                </span>
                                <span className="font-mono text-emerald-400 shrink-0">
                                  {sub.avgPct.toFixed(1)}%
                                </span>
                              </div>
                              <div className="w-full h-2 bg-[#222] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full"
                                  style={{ width: `${Math.min(100, Math.max(3, sub.avgPct))}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-[#71717A] font-mono">
                                Marks: {sub.obtained.toFixed(1)} / {sub.totalMarks.toFixed(0)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* LEVEL 3: ADVANCED DIAGNOSTICS */}
            {(analysisLevel === 'all' || analysisLevel === 'advanced') && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#A1A1AA]">
                  3. Advanced Analysis &amp; Diagnostics
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Subject Mastery Ranking */}
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-3 lg:col-span-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Subject Mastery &amp; Gap Ranking</h3>
                      <span className="text-[11px] text-[#71717A]">Strongest → Needs Focus</span>
                    </div>
                    <div className="space-y-2.5">
                      {subjectMastery.map((s) => {
                        const status =
                          s.avgPct >= 75
                            ? { label: 'Strong', cls: 'bg-emerald-950/60 text-emerald-300 border-emerald-700/40' }
                            : s.avgPct >= 50
                            ? { label: 'Moderate', cls: 'bg-amber-950/60 text-amber-300 border-amber-700/40' }
                            : { label: 'Needs Focus', cls: 'bg-rose-950/60 text-rose-300 border-rose-700/40' }

                        return (
                          <div key={s.name} className="p-3 rounded-xl bg-[#171717] border border-[#252525] space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">{s.name}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] border font-semibold ${status.cls}`}>
                                  {status.label}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono text-[#A1A1AA]">
                                {s.count} tests · Avg <strong className="text-white">{s.avgPct.toFixed(1)}%</strong> · Best{' '}
                                <strong className="text-blue-400">{s.best.toFixed(1)}%</strong>
                              </div>
                            </div>
                            <div className="w-full h-2 bg-[#222] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${Math.min(100, Math.max(3, s.avgPct))}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Difficulty Readiness & Momentum */}
                  <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white">Difficulty Readiness &amp; Momentum</h3>

                    <div className="space-y-2.5">
                      {difficultyBreakdown.map((d) => (
                        <div key={d.level} className="p-3 rounded-xl bg-[#171717] border border-[#252525] space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="uppercase font-bold text-white">{d.level}</span>
                            <span className="font-mono text-[#A1A1AA]">{d.count} attempts</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-blue-400">Score: {d.avgPct.toFixed(1)}%</span>
                            <span className="text-emerald-400">Pass: {d.passRate.toFixed(0)}%</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {recentTrend && (
                      <div className="p-3.5 rounded-xl bg-[#161E2E] border border-blue-900/40 space-y-1">
                        <div className="text-[11px] text-blue-200 font-semibold">Recent 3-Test Momentum</div>
                        <div className="text-lg font-extrabold text-white font-mono">
                          {recentTrend.recentAvg.toFixed(1)}%{' '}
                          <span
                            className={`text-xs ${
                              recentTrend.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            ({recentTrend.delta >= 0 ? '+' : ''}
                            {recentTrend.delta.toFixed(1)}% vs overall avg)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ATTEMPT HISTORY TABLE WITH PAGINATION */}
            <div className="bg-[#121212] border border-[#262626] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-white">Detailed Test History ({filteredAttempts.length})</h2>
                <span className="text-xs font-mono text-[#71717A]">
                  Page {page} of {totalPages}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#262626] text-[#71717A] text-left">
                      <th className="py-2.5 pr-3">Test</th>
                      <th className="py-2.5 px-3">Subject</th>
                      <th className="py-2.5 px-3">Difficulty</th>
                      <th className="py-2.5 px-3">Month</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3">Accuracy</th>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E1E1E]">
                    {paginatedAttempts.map((att) => {
                      const diff = (att.difficulty_level || 'medium').toLowerCase()
                      const diffBadge =
                        diff === 'easy'
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/40'
                          : diff === 'hard'
                          ? 'bg-rose-950/60 text-rose-300 border-rose-800/40'
                          : 'bg-amber-950/60 text-amber-300 border-amber-800/40'

                      return (
                        <tr key={att.id} className="hover:bg-[#171717]">
                          <td className="py-3 pr-3 font-semibold text-white max-w-[240px] truncate">
                            {att.assessment_title}
                          </td>
                          <td className="py-3 px-3 text-[#A1A1AA]">{att.subject_name || 'General'}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] border uppercase font-semibold ${diffBadge}`}>
                              {diff}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[#A1A1AA] font-mono">
                            {formatMonthLabel(getMonthKey(att))}
                          </td>
                          <td className="py-3 px-3 font-mono">
                            <span className={att.passed ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                              {Number(att.percentage || 0).toFixed(1)}%
                            </span>
                            <span className="text-[#71717A] ml-1">
                              ({Number(att.obtained_marks || 0).toFixed(1)}/{Number(att.total_marks || 0).toFixed(0)})
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-blue-400">
                            {Number(att.accuracy || 0).toFixed(1)}%
                          </td>
                          <td className="py-3 px-3 font-mono text-[#A1A1AA]">
                            {formatDuration(att.time_taken_seconds)}
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                            <Link
                              href={`/practice/result/${encodeUrlId(att.id)}`}
                              className="px-2.5 py-1 rounded-lg bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-[#333] text-[11px] font-semibold"
                            >
                              Report
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteAttemptId(att.id)
                                setDeletePassword('')
                                setDeleteError(null)
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/40 text-[11px] font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 border-t border-[#222]">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg bg-[#1A1A1A] border border-[#2C2C2C] text-xs text-white disabled:opacity-40 cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <span className="text-xs font-mono text-[#71717A]">
                    Page {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg bg-[#1A1A1A] border border-[#2C2C2C] text-xs text-white disabled:opacity-40 cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Delete Confirmation Modal */}
        {deleteAttemptId !== null && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl max-w-md w-full p-5 space-y-4">
              <h3 className="text-base font-bold text-white">Delete Test Attempt</h3>
              <p className="text-xs text-[#A1A1AA]">
                Enter your student password to permanently delete this attempt and update all charts and analytics.
              </p>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Student password..."
                className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-red-500"
              />
              {deleteError && <div className="text-xs text-red-400">{deleteError}</div>}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteAttemptId(null)}
                  className="px-3.5 py-2 rounded-xl bg-[#1F1F1F] text-xs text-[#D4D4D8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => handleDeleteAttempt(deleteAttemptId)}
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  {deleting ? 'Deleting...' : 'Delete Attempt'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MyResultsPage() {
  return (
    <Suspense fallback={<CardsGridSkeleton count={6} />}>
      <MyResultsContent />
    </Suspense>
  )
}

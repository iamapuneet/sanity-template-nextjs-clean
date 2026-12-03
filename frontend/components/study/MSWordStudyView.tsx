'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Icons } from '@/components/admin/Icons'

interface QuestionOption {
  key: string
  text: string
  text_hi?: string | null
  is_correct: boolean
}

interface StudyQuestion {
  id: number
  order: number
  question_text: string
  question_text_hi?: string | null
  explanation?: string | null
  explanation_hi?: string | null
  options: QuestionOption[]
}

interface QuestionSet {
  id: number
  title: string
  questions: StudyQuestion[]
}

const SECTION_META = [
  { id: 's1', num: 1, title: 'MS Word क्या है? (Introduction)', keywords: 'ms word परिचय introduction wysiwyg docx doc' },
  { id: 's2', num: 2, title: 'MS Word का इतिहास (History Timeline)', keywords: 'history timeline 1983 1989 1993 1995 1997 2000 2003 2007 2010 2013 2016 2019 365' },
  { id: 's3', num: 3, title: '2007 से पहले vs 2007 में नया', keywords: '2007 before after ribbon docx smartart live preview mini toolbar' },
  { id: 's4', num: 4, title: 'वर्ज़न के अनुसार नए फीचर (Version-wise)', keywords: 'version wise 2010 2013 2016 2019 365 backstage navigation pane aptos calibri' },
  { id: 's5', num: 5, title: 'Word शुरू करना और स्क्रीन के भाग', keywords: 'winword title bar quick access toolbar ribbon ruler status bar' },
  { id: 's6', num: 6, title: 'File के काम: New, Open, Save, Print', keywords: 'file new open save as close print pdf extensions autorecover' },
  { id: 's7', num: 7, title: 'टाइपिंग और Editing', keywords: 'typing editing cursor select cut copy paste undo redo find replace word wrap' },
  { id: 's8', num: 8, title: 'Home Tab – Font Formatting', keywords: 'home tab font bold italic underline subscript superscript change case format painter' },
  { id: 's9', num: 9, title: 'Paragraph Formatting & Styles', keywords: 'paragraph alignment indent spacing bullets numbering tab stops styles heading' },
  { id: 's10', num: 10, title: 'Insert Tab – Table, Picture, Header/Footer', keywords: 'insert tab table picture shape smartart chart header footer page number' },
  { id: 's11', num: 11, title: 'Design & Layout Tab – पेज की सेटिंग', keywords: 'design layout page setup margin orientation portrait landscape a4 columns breaks watermark' },
  { id: 's12', num: 12, title: 'References Tab', keywords: 'references toc table of contents footnote endnote citation caption index cross-reference' },
  { id: 's13', num: 13, title: 'Mailings Tab और Mail Merge', keywords: 'mailings mail merge envelope label data source main document' },
  { id: 's14', num: 14, title: 'Review Tab', keywords: 'review track changes comments spelling grammar word count compare protect' },
  { id: 's15', num: 15, title: 'View Tab – दस्तावेज़ देखने के तरीके', keywords: 'view tab print layout read mode web layout outline draft zoom split macros' },
  { id: 's16', num: 16, title: 'Printing (छपाई)', keywords: 'print preview collate copies duplex pages per sheet' },
  { id: 's17', num: 17, title: 'Security, Password और Macro', keywords: 'security password encrypt mark as final document inspector macro vba developer' },
  { id: 's18', num: 18, title: 'Word में हिंदी टाइपिंग', keywords: 'hindi typing unicode mangal kruti dev inscript remington' },
  { id: 's19', num: 19, title: 'Shortcut Cheat Sheet (एक नज़र में)', keywords: 'shortcut cheat sheet ctrl alt shift f1 f5 f7 f9 f12' },
  { id: 's20', num: 20, title: 'परीक्षा के लिए Quick Revision', keywords: 'quick revision exam points default font zoom extension' },
  { id: 's21', num: 21, title: 'अतिरिक्त Shortcuts और Important Terms', keywords: 'widow orphan collate hyphenation mark entry content controls compatibility mode' },
  { id: 's22', num: 22, title: 'प्रश्न बैंक – सभी Mock Test प्रश्न उत्तर सहित', keywords: 'question bank mock test quiz mcq answers' },
]

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-block px-1.5 py-0.5 text-[11px] font-mono bg-[#1E293B] text-blue-200 border border-[#334155] border-b-2 rounded-md whitespace-nowrap">
    {children}
  </kbd>
)

const ExamTip = ({ title = 'परीक्षा Point:', children }: { title?: string; children: React.ReactNode }) => (
  <div className="border-l-4 border-blue-500 bg-blue-950/30 rounded-r-xl px-4 py-2.5 my-3 text-xs text-blue-100 leading-relaxed">
    <strong className="text-blue-300">{title}</strong> {children}
  </div>
)

const NoteBox = ({ children }: { children: React.ReactNode }) => (
  <div className="border-l-4 border-amber-500 bg-amber-950/25 rounded-r-xl px-4 py-2.5 my-3 text-xs text-amber-100 leading-relaxed">
    {children}
  </div>
)

export default function MSWordStudyView() {
  const [searchQuery, setSearchQuery] = useState('')
  const [completed, setCompleted] = useState<Record<string, boolean>>({})
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([])
  const [loadingQuestions, setLoadingQuestions] = useState(true)
  const [quizMode, setQuizMode] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({})
  const [openSets, setOpenSets] = useState<Record<number, boolean>>({})

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ms_word_study_completed')
      if (saved) setCompleted(JSON.parse(saved))
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadQuestions() {
      try {
        setLoadingQuestions(true)
        const res = await fetch('/api/student/study-questions?topic_id=586')
        const data = await res.json()
        if (!cancelled && data.success && Array.isArray(data.sets)) {
          setQuestionSets(data.sets)
          if (data.sets.length > 0) {
            setOpenSets({ [data.sets[0].id]: true })
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingQuestions(false)
      }
    }
    loadQuestions()
    return () => {
      cancelled = true
    }
  }, [])

  const toggleDone = (id: string) => {
    const next = { ...completed, [id]: !completed[id] }
    setCompleted(next)
    try {
      localStorage.setItem('ms_word_study_completed', JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  const totalQuestions = useMemo(
    () => questionSets.reduce((acc, s) => acc + s.questions.length, 0),
    [questionSets]
  )

  const completedCount = useMemo(
    () => SECTION_META.filter((s) => completed[s.id]).length,
    [completed]
  )

  const progressPct = Math.round((completedCount / SECTION_META.length) * 100)

  const qLower = searchQuery.trim().toLowerCase()

  const matchesSection = (id: string) => {
    if (!qLower) return true
    const meta = SECTION_META.find((s) => s.id === id)
    if (!meta) return true
    if (meta.title.toLowerCase().includes(qLower) || meta.keywords.toLowerCase().includes(qLower)) {
      return true
    }
    if (id === 's22') {
      return questionSets.some((s) =>
        s.questions.some(
          (q) =>
            q.question_text.toLowerCase().includes(qLower) ||
            (q.question_text_hi && q.question_text_hi.toLowerCase().includes(qLower))
        )
      )
    }
    return false
  }

  const quizScore = useMemo(() => {
    let correct = 0
    let answered = 0
    for (const set of questionSets) {
      for (const q of set.questions) {
        const key = `${set.id}-${q.id}`
        const picked = quizAnswers[key]
        if (picked) {
          answered++
          const right = q.options.find((o) => o.is_correct)
          if (right && right.key === picked) correct++
        }
      }
    }
    return { correct, answered }
  }, [questionSets, quizAnswers])

  const SectionHeader = ({ id, num, title, en }: { id: string; num: number; title: string; en?: string }) => (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#262626]">
      <h2 className="text-base sm:text-lg font-bold text-[#FAFAFA] flex items-center gap-2.5">
        <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-xs font-bold">{num}</span>
        <span>
          {title} {en && <span className="text-[#71717A] font-medium text-sm">({en})</span>}
        </span>
      </h2>
      <button
        type="button"
        onClick={() => toggleDone(id)}
        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
          completed[id]
            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50'
            : 'bg-[#1A1A1A] text-[#A1A1AA] border-[#2C2C2C] hover:text-white'
        }`}
      >
        {completed[id] ? '✓ पढ़ा हुआ' : 'Mark Read'}
      </button>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-[#162747] via-[#172136] to-[#121212] rounded-2xl border border-blue-800/40 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Microsoft Word – पूरी गाइड (Beginner → Exam Ready)
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/80 mt-1">
              इतिहास, हर वर्ज़न का नया फीचर, 2007 से पहले और बाद की तुलना, Ribbon के सभी Tabs, Tables, Mail Merge, Shortcuts और {totalQuestions || 323} अभ्यास प्रश्न।
            </p>
          </div>
          <Link
            href="/practice"
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shrink-0"
          >
            Mock Test दें ➔
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">राजस्थान · UP · बिहार · SSC लेवल</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">हिंदी + English शब्द</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">22 अध्याय + {totalQuestions || 323} प्रश्न</span>
        </div>

        {/* Progress */}
        <div className="pt-1 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-blue-200">
            <span>Study Progress: {completedCount} / {SECTION_META.length} अध्याय</span>
            <span className="font-mono font-bold">{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Quick Jump */}
      <div className="bg-[#121212] rounded-2xl border border-[#262626] p-4 space-y-3">
        <div className="relative">
          <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔎 टॉपिक या प्रश्न खोजें… (जैसे: Ribbon, Mail Merge, Ctrl+K, Watermark)"
            className="w-full bg-[#1A1A1A] border border-[#2B2B2B] rounded-xl pl-9 pr-3 py-2 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-hidden focus:border-blue-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SECTION_META.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`px-2 py-1 rounded-lg text-[11px] border transition-colors ${
                completed[s.id]
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
                  : 'bg-[#181818] text-[#A1A1AA] border-[#262626] hover:text-white hover:border-[#3A3A3A]'
              }`}
            >
              {s.num}. {s.title.split('(')[0].trim()}
            </a>
          ))}
        </div>
      </div>

      {/* Section 1 */}
      {matchesSection('s1') && (
        <section id="s1" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s1" num={1} title="MS Word क्या है?" en="Introduction" />
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong className="text-white">Microsoft Word</strong> एक <strong className="text-white">Word Processing Software</strong> है, जिससे letter, resume, report, book, application आदि बनाए जाते हैं।</li>
            <li>यह <strong className="text-white">Application Software</strong> है और <strong className="text-white">Microsoft Office</strong> पैकेज का हिस्सा है (Excel, PowerPoint, Access, Outlook इसी पैकेज में हैं)।</li>
            <li>इसे <strong className="text-white">Charles Simonyi</strong> और <strong className="text-white">Richard Brodie</strong> ने बनाया; कंपनी: <strong className="text-white">Microsoft</strong> (संस्थापक: Bill Gates और Paul Allen)।</li>
            <li>Word एक <strong className="text-white">WYSIWYG</strong> (What You See Is What You Get) editor है – स्क्रीन पर जैसा दिखता है, वैसा ही प्रिंट में आता है।</li>
            <li>Default file extension: <strong className="text-white">.docx</strong> (Word 2003 तक <strong className="text-white">.doc</strong>)।</li>
          </ul>
          <ExamTip>Word = Word Processor | Excel = Spreadsheet | PowerPoint = Presentation | Access = Database | Outlook = Email/Personal Information Manager।</ExamTip>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]"><div className="font-bold text-blue-300 mb-1">📄 Documents</div>Letter, Application, Notice, Report</div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]"><div className="font-bold text-blue-300 mb-1">📚 Long files</div>Book, Thesis, Project with TOC, Index</div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]"><div className="font-bold text-blue-300 mb-1">✉ Mailing</div>Mail Merge, Envelope, Label</div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626]"><div className="font-bold text-blue-300 mb-1">🎨 Design</div>Poster, Brochure, Resume, Certificate</div>
          </div>
        </section>
      )}

      {/* Section 2 */}
      {matchesSection('s2') && (
        <section id="s2" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s2" num={2} title="MS Word का इतिहास" en="History Timeline" />
          <div className="border-l-2 border-blue-500/70 pl-4 space-y-2.5 text-xs sm:text-sm">
            <div><span className="font-bold text-amber-300">1983</span> – <b>Multi-Tool Word</b> (Xenix/MS-DOS) पहली बार जारी हुआ। निर्माता: Charles Simonyi व Richard Brodie।</div>
            <div><span className="font-bold text-blue-300">1985</span> – <b>Word for Macintosh</b> – पहला WYSIWYG और Mouse-आधारित संस्करण।</div>
            <div><span className="font-bold text-amber-300">1989</span> – <b>Word for Windows 1.0</b> (नवंबर 1989) – Windows के लिए पहला Word।</div>
            <div><span className="font-bold text-blue-300">1991</span> – Word for Windows 2.0।</div>
            <div><span className="font-bold text-blue-300">1993</span> – <b>Word 6.0</b> – AutoCorrect और Wizards/Templates आए।</div>
            <div><span className="font-bold text-blue-300">1995</span> – <b>Word 95 (7.0)</b> – 32-bit, लंबे फाइल नाम, Spell-as-you-type (लाल लहरदार रेखा)।</div>
            <div><span className="font-bold text-amber-300">1997</span> – <b>Word 97 (8.0)</b> – Office Assistant (Clippit), VBA, <b>.doc</b> फॉर्मेट (2003 तक चला)।</div>
            <div><span className="font-bold text-blue-300">1999</span> – <b>Word 2000 (9.0)</b> – Click-and-Type, Office Clipboard (24 items)।</div>
            <div><span className="font-bold text-blue-300">2001</span> – <b>Word 2002 / Office XP (10.0)</b> – Smart Tags, Task Pane, Document Recovery, Safe Mode।</div>
            <div><span className="font-bold text-blue-300">2003</span> – <b>Word 2003 (11.0)</b> – Reading Layout, XML सपोर्ट। <i>(आख़िरी Menu + Toolbar वाला संस्करण)</i></div>
            <div><span className="font-bold text-amber-300">2007</span> – <b>Word 2007 (12.0)</b> – <b>Ribbon UI</b>, <b>Office Button</b>, <b>.docx</b> फॉर्मेट, Live Preview, Quick Styles, Themes।</div>
            <div><span className="font-bold text-amber-300">2010</span> – <b>Word 2010 (14.0)</b> – <b>File tab / Backstage view</b>, Navigation Pane, Screenshot, Paste Preview। <i>(वर्ज़न 13 छोड़ा गया)</i></div>
            <div><span className="font-bold text-blue-300">2013</span> – <b>Word 2013 (15.0)</b> – Read Mode, Online Pictures, PDF Reflow, Cloud (OneDrive)।</div>
            <div><span className="font-bold text-blue-300">2016</span> – <b>Word 2016 (16.0)</b> – Tell Me box, Real-time Co-authoring, Smart Lookup।</div>
            <div><span className="font-bold text-blue-300">2019</span> – <b>Word 2019</b> – Immersive Reader, Focus Mode, SVG, 3D Models, Translator।</div>
            <div><span className="font-bold text-blue-300">2021–23</span> – <b>Word 2021 / Microsoft 365</b> – Dark Mode, Dictate, Editor; 2023 से Default फॉन्ट <b>Aptos</b>; <b>Copilot (AI)</b>।</div>
          </div>
          <NoteBox><b>याद रखें:</b> Word 2007 → 2010 → 2013 → 2016 → 2019 → 2021 → 365। संस्करण 13 (2010 में) छोड़ा गया, इसलिए 2010 = 14.0।</NoteBox>
        </section>
      )}

      {/* Section 3 */}
      {matchesSection('s3') && (
        <section id="s3" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s3" num={3} title="2007 से पहले क्या था, और 2007 में क्या नया आया?" />
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-[#2A2A2A]">
              <thead>
                <tr className="bg-[#1A2438] text-blue-200">
                  <th className="border border-[#2A2A2A] p-2 text-left">फीचर / बात</th>
                  <th className="border border-[#2A2A2A] p-2 text-left">2007 से पहले (Word 97–2003)</th>
                  <th className="border border-[#2A2A2A] p-2 text-left">Word 2007 में नया</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['इंटरफ़ेस', 'Menu Bar + Toolbars', 'Ribbon (Tabs + Groups + Commands)'],
                  ['File मेनू', 'File menu', 'Office Button (गोल बटन); 2010 में File tab'],
                  ['File Format', '.doc (Binary), template: .dot', '.docx (Open XML), .docm, .dotx'],
                  ['Quick Access Toolbar', 'नहीं था', 'Save, Undo, Redo – ऊपर बाएँ'],
                  ['Live Preview', 'नहीं था', 'माउस रखते ही फॉर्मेट का Preview'],
                  ['Mini Toolbar', 'नहीं था', 'टेक्स्ट चुनते ही छोटा फ़्लोटिंग टूलबार'],
                  ['Styles', 'सीमित गैलरी', 'Quick Styles, Style Sets, Themes'],
                  ['Contextual Tabs', 'नहीं', 'Table Tools, Picture Tools आदि'],
                  ['Diagrams / Equation', 'Diagram Gallery / Equation Editor 3.0', 'SmartArt व बिल्ट-इन Equation टूल'],
                  ['Inspector & Citations', 'नहीं', 'Document Inspector, Citations & Bibliography'],
                  ['Word Count', 'अलग Dialog में', 'Status bar में लाइव शब्द संख्या'],
                ].map(([f, b, a], idx) => (
                  <tr key={idx} className="odd:bg-[#151515]">
                    <td className="border border-[#2A2A2A] p-2 font-semibold text-white">{f}</td>
                    <td className="border border-[#2A2A2A] p-2">{b}</td>
                    <td className="border border-[#2A2A2A] p-2 text-emerald-300">{a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            <strong className="text-white">जो फीचर 2007 से पहले भी थे:</strong> Spelling &amp; Grammar, Thesaurus, Find &amp; Replace, Track Changes, Comments, Mail Merge, Tables, Columns, Drop Cap, WordArt, Footnote/Endnote, Header &amp; Footer, Macros (VBA), Format Painter, Templates, AutoCorrect, AutoRecover।
          </p>
          <ExamTip title="Trick:">“रिबन, .docx, Live Preview, SmartArt, Quick Access Toolbar, Mini Toolbar, Contextual tabs” = <b>2007 के नए</b>। “Backstage, Navigation Pane, Screenshot” = <b>2010</b>। “Read Mode, PDF Reflow” = <b>2013</b>। “Tell Me” = <b>2016</b>।</ExamTip>
        </section>
      )}

      {/* Section 4 */}
      {matchesSection('s4') && (
        <section id="s4" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s4" num={4} title="वर्ज़न के अनुसार नए फीचर" en="Version-wise" />
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-[#2A2A2A]">
              <thead>
                <tr className="bg-[#1A2438] text-blue-200">
                  <th className="border border-[#2A2A2A] p-2 text-left">वर्ज़न</th>
                  <th className="border border-[#2A2A2A] p-2 text-left">मुख्य नए फीचर</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Word 97', 'Office Assistant, VBA, अपने-आप Grammar check, .doc फॉर्मेट, AutoRecover'],
                  ['Word 2000', 'Click & Type, Personalized Menus, Office Clipboard (24 items)'],
                  ['Word 2002 (XP)', 'Smart Tags, Task Panes, Document Recovery, Safe Mode'],
                  ['Word 2003', 'Reading Layout, Research task pane, XML, IRM, Compare side by side'],
                  ['Word 2007', 'Ribbon, Office Button, .docx, Live Preview, Quick Styles, Themes, SmartArt, Equation, Cover Page, Document Inspector'],
                  ['Word 2010', 'File tab (Backstage view), Navigation Pane, Screenshot, Paste Preview, Remove Background, Ribbon Customize, बिल्ट-इन PDF Save'],
                  ['Word 2013', 'Read Mode, Online Pictures/Video, PDF Reflow, Live Layout, Simple Markup, Resume Reading, Cloud Save'],
                  ['Word 2016', 'Tell Me “What do you want to do?”, Real-time Co-authoring, Smart Lookup, Ink Equation, Share बटन'],
                  ['Word 2019', 'Immersive Reader, Focus Mode, SVG graphics, Icons, 3D Models, Translator'],
                  ['Word 2021 / 365', 'Dark Mode, Dictate, Editor, AutoSave, Transcribe, डिफ़ॉल्ट फॉन्ट Aptos, Copilot (AI)'],
                ].map(([v, d], idx) => (
                  <tr key={idx} className="odd:bg-[#151515]">
                    <td className="border border-[#2A2A2A] p-2 font-semibold text-blue-300 whitespace-nowrap">{v}</td>
                    <td className="border border-[#2A2A2A] p-2">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <NoteBox>Default फॉन्ट: Word 2003 → <b>Times New Roman</b> (10pt) | Word 2007–2019 → <b>Calibri 11</b> | नया Microsoft 365 → <b>Aptos</b>।<br />Default Line Spacing: 2003 → Single | 2007/2010 → 1.15 | 2013 के बाद → 1.08 (8 pt बाद में)।</NoteBox>
        </section>
      )}

      {/* Section 5 */}
      {matchesSection('s5') && (
        <section id="s5" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s5" num={5} title="Word शुरू करना और स्क्रीन के भाग" />
          <p className="text-xs"><b>खोलने के तरीके:</b> Start → Word, या <Kbd>Win</Kbd>+<Kbd>R</Kbd> में <code className="px-1.5 py-0.5 bg-[#1E1E1E] rounded text-amber-300">winword</code> लिखकर Enter।</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-[#2A2A2A]">
              <tbody>
                {[
                  ['Title Bar', 'सबसे ऊपर – फाइल का नाम + Minimize/Maximize/Close'],
                  ['Quick Access Toolbar', 'ऊपर बाएँ – Save, Undo, Redo'],
                  ['Ribbon', 'Tabs, Groups और Commands का समूह (Ctrl+F1 से छोटा/बड़ा)'],
                  ['Ruler', 'Margins, Indents, Tab stops सेट करने के लिए (View → Ruler)'],
                  ['Document Area / Insertion Point', 'टाइप करने की जगह व टिमटिमाता कर्सर'],
                  ['Status Bar', 'सबसे नीचे – Page no., Word Count, Language, View buttons, Zoom slider (10%–500%)'],
                ].map(([k, v], idx) => (
                  <tr key={idx} className="odd:bg-[#151515]">
                    <td className="border border-[#2A2A2A] p-2 font-semibold text-white">{k}</td>
                    <td className="border border-[#2A2A2A] p-2">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {['File', 'Home', 'Insert', 'Design', 'Layout', 'References', 'Mailings', 'Review', 'View', 'Help', 'Developer (छिपा रहता है)'].map((t) => (
              <span key={t} className="px-2.5 py-1 rounded-lg bg-[#1A2438] text-blue-200 border border-blue-900/40 font-semibold">{t}</span>
            ))}
          </div>
        </section>
      )}

      {/* Section 6 */}
      {matchesSection('s6') && (
        <section id="s6" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s6" num={6} title="File के काम: New, Open, Save, Close, Print" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <table className="w-full border-collapse border border-[#2A2A2A]">
              <thead><tr className="bg-[#1A2438] text-blue-200"><th className="border border-[#2A2A2A] p-2 text-left">काम</th><th className="border border-[#2A2A2A] p-2 text-left">Shortcut</th></tr></thead>
              <tbody>
                {[
                  ['नया Document', 'Ctrl + N'],
                  ['पुराना खोलना', 'Ctrl + O'],
                  ['सेव करना (Save)', 'Ctrl + S'],
                  ['नाम बदलकर सेव (Save As)', 'F12'],
                  ['Document बंद (Close)', 'Ctrl + W'],
                  ['Word बंद (Exit)', 'Alt + F4'],
                  ['प्रिंट (Print)', 'Ctrl + P'],
                ].map(([a, b], i) => (
                  <tr key={i} className="odd:bg-[#151515]"><td className="border border-[#2A2A2A] p-2">{a}</td><td className="border border-[#2A2A2A] p-2"><Kbd>{b}</Kbd></td></tr>
                ))}
              </tbody>
            </table>
            <table className="w-full border-collapse border border-[#2A2A2A]">
              <thead><tr className="bg-[#1A2438] text-blue-200"><th className="border border-[#2A2A2A] p-2 text-left">Extension</th><th className="border border-[#2A2A2A] p-2 text-left">मतलब</th></tr></thead>
              <tbody>
                {[
                  ['.doc / .docx', 'Word 97–2003 / Word 2007+'],
                  ['.docm', 'Macro वाला Document'],
                  ['.dot / .dotx / .dotm', 'Template (2003 / 2007+ / macro)'],
                  ['.rtf / .txt', 'WordPad (.rtf) / Notepad (.txt)'],
                  ['.pdf / .odt', 'PDF / LibreOffice Writer (.odt)'],
                ].map(([a, b], i) => (
                  <tr key={i} className="odd:bg-[#151515]"><td className="border border-[#2A2A2A] p-2 font-mono text-amber-300">{a}</td><td className="border border-[#2A2A2A] p-2">{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <ExamTip title="AutoRecover:">Word हर <b>10 मिनट</b> में अस्थायी कॉपी सेव करता है, ताकि क्रैश या बिजली जाने पर फाइल वापस मिल सके।</ExamTip>
        </section>
      )}

      {/* Section 7 */}
      {matchesSection('s7') && (
        <section id="s7" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s7" num={7} title="टाइपिंग और Editing" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <ul className="list-disc pl-5 space-y-1">
              <li><Kbd>Home</Kbd> / <Kbd>End</Kbd>: लाइन की शुरुआत / अंत।</li>
              <li><Kbd>Ctrl+Home</Kbd> / <Kbd>Ctrl+End</Kbd>: Document की शुरुआत / अंत।</li>
              <li><Kbd>Ctrl+G</Kbd> या <Kbd>F5</Kbd>: Go To (पेज/लाइन पर जाना)।</li>
              <li><b>Double-click</b> = शब्द; <b>Triple-click</b> = पूरा पैराग्राफ; बाएँ margin में click = पूरी लाइन; <Kbd>Ctrl+Click</Kbd> = पूरा वाक्य; <Kbd>Ctrl+A</Kbd> = पूरा Document।</li>
            </ul>
            <ul className="list-disc pl-5 space-y-1">
              <li>Cut <Kbd>Ctrl+X</Kbd>, Copy <Kbd>Ctrl+C</Kbd>, Paste <Kbd>Ctrl+V</Kbd>, Paste Special <Kbd>Ctrl+Alt+V</Kbd>।</li>
              <li>Undo <Kbd>Ctrl+Z</Kbd>, Redo/Repeat <Kbd>Ctrl+Y</Kbd> या <Kbd>F4</Kbd>।</li>
              <li>Find <Kbd>Ctrl+F</Kbd>, Replace <Kbd>Ctrl+H</Kbd>, Spelling <Kbd>F7</Kbd>, Thesaurus <Kbd>Shift+F7</Kbd>।</li>
              <li><b>Word Wrap:</b> लाइन भरने पर अपने-आप अगली लाइन; लाइन ब्रेक: <Kbd>Shift+Enter</Kbd>। Office Clipboard में अधिकतम <b>24 आइटम</b>।</li>
            </ul>
          </div>
        </section>
      )}

      {/* Section 8 */}
      {matchesSection('s8') && (
        <section id="s8" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s8" num={8} title="Home Tab – Font Formatting" />
          <div className="flex flex-wrap gap-2 text-xs">
            <span><Kbd>Ctrl+B</Kbd> Bold</span>
            <span><Kbd>Ctrl+I</Kbd> Italic</span>
            <span><Kbd>Ctrl+U</Kbd> Underline</span>
            <span><Kbd>Ctrl+D</Kbd> Font Dialog</span>
            <span><Kbd>Ctrl+=</Kbd> Subscript (H₂O)</span>
            <span><Kbd>Ctrl+Shift+=</Kbd> Superscript (x²)</span>
            <span><Kbd>Shift+F3</Kbd> Change Case</span>
            <span><Kbd>Ctrl+Space</Kbd> Clear Char Format</span>
            <span><Kbd>Ctrl+Shift+C / V</Kbd> Format Painter</span>
          </div>
          <ExamTip>1 inch = 72 points. Font Size सीमा: 1 से 1638 pt (Default = 11 pt). Format Painter पर <b>Double-click</b> करने से कई जगह फॉर्मेटिंग लगा सकते हैं।</ExamTip>
        </section>
      )}

      {/* Section 9 */}
      {matchesSection('s9') && (
        <section id="s9" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s9" num={9} title="Paragraph Formatting & Styles" />
          <div className="flex flex-wrap gap-2 text-xs">
            <span><Kbd>Ctrl+L</Kbd> Left</span>
            <span><Kbd>Ctrl+E</Kbd> Center</span>
            <span><Kbd>Ctrl+R</Kbd> Right</span>
            <span><Kbd>Ctrl+J</Kbd> Justify</span>
            <span><Kbd>Ctrl+1 / 5 / 2</Kbd> Line Spacing (1 / 1.5 / 2)</span>
            <span><Kbd>Ctrl+M</Kbd> Indent</span>
            <span><Kbd>Ctrl+T</Kbd> Hanging Indent</span>
            <span><Kbd>Ctrl+Shift+L</Kbd> Bullets</span>
            <span><Kbd>Ctrl+Shift+8</Kbd> Show/Hide ¶</span>
            <span><Kbd>Ctrl+Shift+N</Kbd> Normal Style</span>
            <span><Kbd>Ctrl+Alt+1</Kbd> Heading 1</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><b>Tab Stops (5 प्रकार):</b> Left, Center, Right, Decimal, Bar (Default Tab Stop = <b>0.5 inch</b>; Leader = बिंदुओं की लाइन)।</li>
            <li><b>Hanging Indent:</b> पहली लाइन को छोड़कर बाकी सभी लाइनें अंदर खिसकती हैं।</li>
            <li><b>Table of Contents</b> बनाने के लिए Word <b>Heading Styles</b> का उपयोग करता है।</li>
          </ul>
        </section>
      )}

      {/* Section 10 */}
      {matchesSection('s10') && (
        <section id="s10" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s10" num={10} title="Insert Tab – Table, Picture, Header/Footer" />
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
            <li><b>Pages:</b> Cover Page, Blank Page, Page Break (<Kbd>Ctrl+Enter</Kbd>)।</li>
            <li><b>Tables:</b> Cell = Row और Column का मिलन। <Kbd>Tab</Kbd> = अगली Cell; अंतिम Cell में Tab = नई Row; <b>Merge Cells</b>, <b>Split Cells</b>, <b>Split Table</b> (<Kbd>Ctrl+Shift+Enter</Kbd>), <b>Formula</b> (<code className="text-amber-300">=SUM(ABOVE)</code>)।</li>
            <li><b>Illustrations:</b> Pictures, Shapes, Icons, SmartArt, Chart, Screenshot, 3D Models। Text Wrapping: In Line with Text, Square, Tight, Behind/In Front of Text।</li>
            <li><b>Links:</b> Hyperlink (<Kbd>Ctrl+K</Kbd>), Bookmark, Cross-reference।</li>
            <li><b>Header &amp; Footer:</b> Header = ऊपर, Footer = नीचे; Different First Page, Different Odd &amp; Even, Link to Previous।</li>
            <li><b>Text &amp; Symbols:</b> Text Box, Quick Parts, WordArt, Drop Cap, Equation, Symbol (© <Kbd>Ctrl+Alt+C</Kbd>, ™ <Kbd>Ctrl+Alt+T</Kbd>, ® <Kbd>Ctrl+Alt+R</Kbd>)।</li>
          </ul>
        </section>
      )}

      {/* Section 11 */}
      {matchesSection('s11') && (
        <section id="s11" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm text-[#D4D4D8] space-y-3">
          <SectionHeader id="s11" num={11} title="Design & Layout Tab – पेज की सेटिंग" />
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
            <li><b>Margins:</b> Normal = 1 inch, Narrow = 0.5 inch; <b>Gutter margin</b> = बाइंडिंग के लिए अतिरिक्त जगह; <b>Mirror margins</b> = दोनों तरफ़ छपाई।</li>
            <li><b>Orientation:</b> <b>Portrait</b> (खड़ा, Default) या <b>Landscape</b> (आड़ा)।</li>
            <li><b>Size:</b> Letter (8.5×11 in), <b>A4 (8.27×11.69 in = 210×297 mm)</b>, Legal (8.5×14 in)।</li>
            <li><b>Columns &amp; Breaks:</b> Page, Column, Section Break (Next Page, Continuous, Even, Odd); Hard Break = <Kbd>Ctrl+Enter</Kbd>।</li>
            <li><b>Design Tab:</b> Themes, Colors, Fonts, <b>Watermark</b>, Page Color, Page Borders।</li>
          </ul>
        </section>
      )}

      {/* Section 12-18 Condensed Cards */}
      {(matchesSection('s12') || matchesSection('s13') || matchesSection('s14') || matchesSection('s15') || matchesSection('s16') || matchesSection('s17') || matchesSection('s18')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matchesSection('s12') && (
            <section id="s12" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s12" num={12} title="References Tab" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Table of Contents:</b> Heading styles से; Update = <Kbd>F9</Kbd>।</li>
                <li><b>Footnote:</b> उसी पेज के नीचे (<Kbd>Ctrl+Alt+F</Kbd>)।</li>
                <li><b>Endnote:</b> Document के अंत में (<Kbd>Ctrl+Alt+D</Kbd>)।</li>
                <li><b>Citation &amp; Bibliography:</b> APA, MLA शैलियाँ; <b>Caption</b> (Figure 1); <b>Mark Entry</b> (Index); <b>Cross-reference</b>।</li>
              </ul>
            </section>
          )}
          {matchesSection('s13') && (
            <section id="s13" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s13" num={13} title="Mailings Tab & Mail Merge" />
              <p>एक ही पत्र को कई लोगों के नाम-पते के साथ बनाना। दो भाग: <b>Main Document</b> + <b>Data Source</b> (Excel/Access/Outlook)।</p>
              <p><b>Steps:</b> Start Mail Merge → Select Recipients → Insert Merge Field (<code>«Name»</code>) → Preview Results → Finish &amp; Merge।</p>
              <ExamTip>Mail Merge से: Letters, E-mail, Envelopes, Labels, Directory बनते हैं (Spreadsheet नहीं)।</ExamTip>
            </section>
          )}
          {matchesSection('s14') && (
            <section id="s14" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s14" num={14} title="Review Tab" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Proofing:</b> Spelling (<Kbd>F7</Kbd>), Thesaurus (<Kbd>Shift+F7</Kbd>), Word Count (<Kbd>Ctrl+Shift+G</Kbd>)। लाल लहरदार रेखा = संभावित वर्तनी त्रुटि।</li>
                <li><b>Comments:</b> New Comment (<Kbd>Ctrl+Alt+M</Kbd>)।</li>
                <li><b>Track Changes:</b> (<Kbd>Ctrl+Shift+E</Kbd>) बदलाव रिकॉर्ड करता है; Accept/Reject, <b>Compare</b>, <b>Combine</b>, <b>Restrict Editing</b>।</li>
              </ul>
            </section>
          )}
          {matchesSection('s15') && (
            <section id="s15" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s15" num={15} title="View Tab" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>5 Views:</b> Print Layout (Default), Read Mode (2013+), Web Layout, Outline, Draft (तेज़ टाइपिंग, Header/Footer नहीं)।</li>
                <li><b>Zoom:</b> 10% से 500%। <b>Show:</b> Ruler, Gridlines, Navigation Pane।</li>
                <li><b>Window:</b> Split, Arrange All, View Side by Side; <b>Macros</b> (<Kbd>Alt+F8</Kbd>), VBA (<Kbd>Alt+F11</Kbd>)।</li>
              </ul>
            </section>
          )}
          {matchesSection('s16') && (
            <section id="s16" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s16" num={16} title="Printing" />
              <ul className="list-disc pl-4 space-y-1">
                <li><Kbd>Ctrl+P</Kbd> या <Kbd>Ctrl+F2</Kbd> (Print Preview)।</li>
                <li><b>Collate:</b> हर प्रति पूरे क्रम में छपे (1,2,3 | 1,2,3)।</li>
                <li><b>Pages:</b> <code className="text-amber-300">1-3, 5</code>; <b>Duplex:</b> दोनों ओर; Pages Per Sheet।</li>
              </ul>
            </section>
          )}
          {matchesSection('s17') && (
            <section id="s17" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2">
              <SectionHeader id="s17" num={17} title="Security, Password & Macro" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Password:</b> File → Info → Protect Document → Encrypt with Password।</li>
                <li><b>Mark as Final</b> (Read-only), <b>Document Inspector</b> (मेटाडेटा हटाना)।</li>
                <li><b>Macro:</b> भाषा <b>VBA</b>; <b>Developer Tab</b> डिफ़ॉल्ट छिपा रहता है।</li>
              </ul>
            </section>
          )}
          {matchesSection('s18') && (
            <section id="s18" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-2 md:col-span-2">
              <SectionHeader id="s18" num={18} title="Word में हिंदी टाइपिंग" />
              <p><b>Unicode</b> फॉन्ट (<b>Mangal</b>) हर जगह सही दिखते हैं; <b>Non-Unicode (Legacy)</b> जैसे Kruti Dev, DevLys, Chanakya को उसी फॉन्ट की आवश्यकता होती है। मानक कीबोर्ड लेआउट: <b>InScript</b> (अन्य: Remington Gail/CBI, Phonetic)।</p>
            </section>
          )}
        </div>
      )}

      {/* Section 19 & 20 */}
      {matchesSection('s19') && (
        <section id="s19" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-3">
          <SectionHeader id="s19" num={19} title="Shortcut Cheat Sheet (एक नज़र में)" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">File</div><div><Kbd>Ctrl+N</Kbd> नया · <Kbd>Ctrl+O</Kbd> खोलो · <Kbd>Ctrl+S</Kbd> सेव · <Kbd>F12</Kbd> Save As · <Kbd>Ctrl+P</Kbd> प्रिंट · <Kbd>Ctrl+W</Kbd> बंद · <Kbd>Alt+F4</Kbd> Exit</div></div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Edit</div><div><Kbd>Ctrl+X/C/V</Kbd> · <Kbd>Ctrl+Z</Kbd> Undo · <Kbd>Ctrl+Y/F4</Kbd> Redo · <Kbd>Ctrl+A</Kbd> Select All · <Kbd>Ctrl+F/H</Kbd> Find/Replace</div></div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Format</div><div><Kbd>Ctrl+B/I/U</Kbd> · <Kbd>Ctrl+E/L/R/J</Kbd> · <Kbd>Ctrl+D</Kbd> Font · <Kbd>Shift+F3</Kbd> Case · <Kbd>Ctrl+Shift+C/V</Kbd></div></div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Insert</div><div><Kbd>Ctrl+K</Kbd> Link · <Kbd>Ctrl+Enter</Kbd> Page Break · <Kbd>Alt+Shift+D/T</Kbd> Date/Time · <Kbd>Ctrl+Alt+C/T/R</Kbd> ©/™/®</div></div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Check</div><div><Kbd>F7</Kbd> Spelling · <Kbd>Shift+F7</Kbd> Thesaurus · <Kbd>Ctrl+Shift+G</Kbd> Word Count · <Kbd>F1</Kbd> Help · <Kbd>F5</Kbd> Go To · <Kbd>F9</Kbd> Update</div></div>
            <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Review</div><div><Kbd>Ctrl+Shift+E</Kbd> Track Changes · <Kbd>Ctrl+Alt+M</Kbd> Comment · <Kbd>Ctrl+Alt+F/D</Kbd> Footnote/Endnote</div></div>
          </div>
        </section>
      )}

      {matchesSection('s20') && (
        <section id="s20" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs sm:text-sm text-[#D4D4D8] space-y-2">
          <SectionHeader id="s20" num={20} title="परीक्षा के लिए Quick Revision" />
          <ul className="list-disc pl-5 space-y-1">
            <li>Default extension: <b>.docx</b> (2003 तक <b>.doc</b>), Template: <b>Normal.dotm</b> (.dotx)।</li>
            <li><b>Ribbon</b> = Word 2007 | <b>Backstage/File tab</b> = 2010 | <b>Read Mode</b> = 2013 | <b>Tell Me</b> = 2016।</li>
            <li>Default View: <b>Print Layout</b> | Orientation: <b>Portrait</b> | Font: <b>Calibri 11</b> (365 में Aptos)।</li>
            <li>Zoom सीमा: <b>10%–500%</b> | Font Size: <b>1–1638 pt</b> | AutoRecover: <b>10 मिनट</b> | Undo levels: ~100।</li>
          </ul>
        </section>
      )}

      {matchesSection('s21') && (
        <section id="s21" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-xs text-[#D4D4D8] space-y-3">
          <SectionHeader id="s21" num={21} title="अतिरिक्त Shortcuts और Important Terms" en="Mock Test Points" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <ul className="list-disc pl-4 space-y-1">
              <li><Kbd>Ctrl+F1</Kbd> Ribbon toggle · <Kbd>Ctrl+F2</Kbd> Print Preview · <Kbd>Ctrl+F6</Kbd> Next Window</li>
              <li><Kbd>Ctrl+Backspace</Kbd> / <Kbd>Ctrl+Delete</Kbd> बायाँ/दायाँ शब्द हटाना</li>
              <li><Kbd>Ctrl+Shift+A</Kbd> ALL CAPS · <Kbd>Ctrl+Shift+K</Kbd> Small Caps · <Kbd>Ctrl+[ / ]</Kbd> ±1 pt</li>
              <li><Kbd>Ctrl+Shift+D</Kbd> Double underline · <Kbd>Ctrl+Shift+W</Kbd> Words-only underline</li>
              <li><Kbd>Ctrl+Q</Kbd> Paragraph format हटाना · <Kbd>F8</Kbd> Extend Selection · <Kbd>Shift+F5</Kbd> पिछली जगह</li>
              <li><Kbd>Ctrl+Shift+F9</Kbd> Hyperlink हटाना · <Kbd>Ctrl+Shift+F5</Kbd> Bookmark · <Kbd>Alt</Kbd> KeyTips</li>
            </ul>
            <ul className="list-disc pl-4 space-y-1">
              <li><b>Widow / Orphan:</b> अंतिम लाइन अगले पेज पर अकेली / पहली लाइन पेज के नीचे अकेली।</li>
              <li><b>Compatibility Mode:</b> पुरानी .doc फाइल खोलने पर टाइटल बार में दिखता है।</li>
              <li><b>Content Controls:</b> Developer tab में इंटरैक्टिव फॉर्म तत्व।</li>
              <li><b>ScreenTip:</b> कमांड पर माउस रखने पर आने वाला विवरण; <b>I-beam:</b> टेक्स्ट पर माउस पॉइंटर।</li>
              <li><b>mailto:</b> ईमेल हाइपरलिंक उपसर्ग; <b>Dialog Box Launcher:</b> ग्रुप के कोने का तीर।</li>
            </ul>
          </div>
        </section>
      )}

      {/* Section 22: Question Bank + Interactive Quiz */}
      {matchesSection('s22') && (
        <section id="s22" className="bg-[#121212] rounded-2xl border border-[#262626] p-5 space-y-4">
          <SectionHeader id="s22" num={22} title={`प्रश्न बैंक – सभी Mock Test प्रश्न उत्तर सहित (${totalQuestions} प्रश्न)`} />

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#181818] border border-[#262626] rounded-xl p-3">
            <div className="text-xs text-[#A1A1AA]">
              {quizMode ? (
                <span>
                  Quiz Mode चालू है — Score:{' '}
                  <strong className="text-emerald-400">{quizScore.correct}</strong> / {quizScore.answered} हल किए
                </span>
              ) : (
                <span>सभी उत्तर हरे रंग (✔) में चिह्नित हैं। खुद को परखने के लिए Quiz Mode चालू करें।</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {quizMode && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="px-2.5 py-1 rounded-lg bg-[#222] text-xs text-[#D4D4D8] hover:text-white border border-[#333]"
                >
                  Reset Quiz
                </button>
              )}
              <button
                type="button"
                onClick={() => setQuizMode((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  quizMode
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {quizMode ? '📖 Answer View देखें' : '🎯 Interactive Quiz Mode'}
              </button>
            </div>
          </div>

          {loadingQuestions ? (
            <div className="py-8 text-center text-xs text-[#71717A]">Loading {323} MS Word questions...</div>
          ) : questionSets.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#71717A]">No questions found for MS Word.</div>
          ) : (
            <div className="space-y-3">
              {questionSets.map((set) => {
                const filteredQs = qLower
                  ? set.questions.filter(
                      (q) =>
                        q.question_text.toLowerCase().includes(qLower) ||
                        (q.question_text_hi && q.question_text_hi.toLowerCase().includes(qLower))
                    )
                  : set.questions
                if (qLower && filteredQs.length === 0) return null
                const isOpen = Boolean(openSets[set.id] || qLower)

                return (
                  <div key={set.id} className="border border-[#2A2A2A] rounded-xl bg-[#161616] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenSets((prev) => ({ ...prev, [set.id]: !prev[set.id] }))}
                      className="w-full px-4 py-3 flex items-center justify-between text-left bg-[#1A1A1A] hover:bg-[#202020] transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-blue-300">
                        {isOpen ? '▾' : '▸'} {set.title}
                      </span>
                      <span className="text-[11px] text-[#A1A1AA] font-mono shrink-0">
                        {filteredQs.length} प्रश्न
                      </span>
                    </button>

                    {isOpen && (
                      <div className="p-3 sm:p-4 space-y-3">
                        {filteredQs.map((q) => {
                          const ansKey = `${set.id}-${q.id}`
                          const picked = quizAnswers[ansKey]
                          const showSolution = !quizMode || Boolean(picked)

                          return (
                            <div key={q.id} className="p-3.5 rounded-xl bg-[#121212] border border-[#262626] space-y-2">
                              <div className="text-xs sm:text-sm font-semibold text-[#FAFAFA]">
                                {q.order}. {q.question_text_hi || q.question_text}
                                {q.question_text_hi && (
                                  <div className="text-[11px] font-normal text-[#8E8E93] mt-0.5">{q.question_text}</div>
                                )}
                              </div>

                              <div className="space-y-1.5">
                                {q.options.map((opt) => {
                                  const isPicked = picked === opt.key
                                  const isCorrect = opt.is_correct

                                  let cls = 'bg-[#181818] border-[#2A2A2A] text-[#D4D4D8]'
                                  if (showSolution && isCorrect) {
                                    cls = 'bg-emerald-950/60 border-emerald-600/60 text-emerald-200 font-semibold'
                                  } else if (quizMode && isPicked && !isCorrect) {
                                    cls = 'bg-red-950/60 border-red-600/60 text-red-200'
                                  }

                                  if (quizMode) {
                                    return (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        disabled={Boolean(picked)}
                                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [ansKey]: opt.key }))}
                                        className={`w-full text-left px-3 py-1.5 rounded-lg border text-xs transition-colors ${cls}`}
                                      >
                                        {showSolution && isCorrect ? '✔ ' : ''}
                                        {opt.key}) {opt.text_hi || opt.text}
                                        {opt.text_hi && opt.text_hi !== opt.text && (
                                          <span className="text-[#8E8E93]"> ({opt.text})</span>
                                        )}
                                      </button>
                                    )
                                  }

                                  return (
                                    <div key={opt.key} className={`px-3 py-1.5 rounded-lg border text-xs ${cls}`}>
                                      {isCorrect ? '✔ ' : ''}
                                      {opt.key}) {opt.text_hi || opt.text}
                                      {opt.text_hi && opt.text_hi !== opt.text && (
                                        <span className="text-[#8E8E93]"> ({opt.text})</span>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>

                              {showSolution && (q.explanation_hi || q.explanation) && (
                                <div className="text-[11px] text-[#A1A1AA] bg-[#171717] rounded-lg px-3 py-2 border border-[#242424]">
                                  💡 {q.explanation_hi || q.explanation}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Icons } from '@/components/admin/Icons'
import MSWordConceptNotes from './MSWordConceptNotes'
import MSWordPart2Notes from './MSWordPart2Notes'

const SECTION_META = [
  { id: 's1', num: 1, title: 'MS Word क्या है? (आसान परिचय)', keywords: 'ms word परिचय introduction wysiwyg docx doc' },
  { id: 's2', num: 2, title: 'MS Word का इतिहास (1983 से आज तक)', keywords: 'history timeline 1983 1989 1993 1995 1997 2000 2003 2007 2010 2013 2016 2019 365' },
  { id: 's3', num: 3, title: '2007 से पहले और बाद में क्या बदला?', keywords: '2007 before after ribbon docx smartart live preview mini toolbar' },
  { id: 's4', num: 4, title: 'हर वर्ज़न के मुख्य नए फीचर', keywords: 'version wise 2010 2013 2016 2019 365 backstage navigation pane aptos calibri' },
  { id: 's5', num: 5, title: 'Word शुरू करना और स्क्रीन के भाग', keywords: 'winword title bar quick access toolbar ribbon ruler status bar' },
  { id: 's6', num: 6, title: 'File के काम: New, Open, Save, Close, Print', keywords: 'file new open save as close print pdf extensions autorecover' },
  { id: 's7', num: 7, title: 'टाइपिंग, Select करना और Editing (Cut/Copy/Paste)', keywords: 'typing editing cursor select cut copy paste undo redo find replace word wrap' },
  { id: 's8', num: 8, title: 'Home Tab – Font को सुंदर बनाना', keywords: 'home tab font bold italic underline subscript superscript change case format painter' },
  { id: 's9', num: 9, title: 'Paragraph, Alignment, Indent, Tab Stops और Styles', keywords: 'paragraph alignment indent spacing bullets numbering tab stops styles heading' },
  { id: 's10', num: 10, title: 'Insert Tab – Table, Photo, Header/Footer जोड़ना', keywords: 'insert tab table picture shape smartart chart header footer page number' },
  { id: 's11', num: 11, title: 'Design & Layout Tab – पेज की पूरी सेटिंग', keywords: 'design layout page setup margin orientation portrait landscape a4 columns breaks watermark' },
  { id: 's12', num: 12, title: 'References Tab – विषय-सूची, Footnote व Endnote', keywords: 'references toc table of contents footnote endnote citation caption index cross-reference' },
  { id: 's13', num: 13, title: 'Mailings Tab – Mail Merge (एक साथ कई पत्र)', keywords: 'mailings mail merge envelope label data source main document' },
  { id: 's14', num: 14, title: 'Review Tab – Spelling, Comment और Track Changes', keywords: 'review track changes comments spelling grammar word count compare protect' },
  { id: 's15', num: 15, title: 'View Tab – पेज देखने के 5 तरीके और Zoom', keywords: 'view tab print layout read mode web layout outline draft zoom split macros' },
  { id: 's16', num: 16, title: 'Printing (कागज़ पर छपाई की सेटिंग)', keywords: 'print preview collate copies duplex pages per sheet' },
  { id: 's17', num: 17, title: 'Security, Password और Macro (VBA)', keywords: 'security password encrypt mark as final document inspector macro vba developer' },
  { id: 's18', num: 18, title: 'Word में हिंदी टाइपिंग (Mangal vs Kruti Dev)', keywords: 'hindi typing unicode mangal kruti dev inscript remington' },
  { id: 's19', num: 19, title: 'Shortcut Cheat Sheet (एक नज़र में)', keywords: 'shortcut cheat sheet ctrl alt shift f1 f5 f7 f9 f12' },
  { id: 's20', num: 20, title: 'परीक्षा के लिए Quick Revision (One-Liners)', keywords: 'quick revision exam points default font zoom extension' },
  { id: 's21', num: 21, title: 'खास Terms और Extra Shortcuts', keywords: 'widow orphan collate hyphenation mark entry content controls compatibility mode' },
]

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-block px-1.5 py-0.5 text-xs font-mono bg-[#1E293B] text-blue-200 border border-[#334155] border-b-2 rounded-md whitespace-nowrap">
    {children}
  </kbd>
)

const SimpleBox = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-xl bg-[#171717] border border-[#2A2A2A] p-4 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
    <div className="font-bold text-emerald-300">{title}</div>
    <div className="text-[#D4D4D8]">{children}</div>
  </div>
)

const ExamTip = ({ title = 'परीक्षा Point:', children }: { title?: string; children: React.ReactNode }) => (
  <div className="border-l-4 border-blue-500 bg-blue-950/30 rounded-r-xl px-4 py-3 my-2.5 text-sm leading-relaxed text-blue-100">
    <strong className="text-blue-300">{title}</strong> {children}
  </div>
)

const NoteBox = ({ children }: { children: React.ReactNode }) => (
  <div className="border-l-4 border-amber-500 bg-amber-950/25 rounded-r-xl px-4 py-3 my-2.5 text-sm leading-relaxed text-amber-100">
    {children}
  </div>
)

export default function MSWordStudyView() {
  const [activeTab, setActiveTab] = useState<'easy' | 'part2' | 'concepts'>('easy')
  const [searchQuery, setSearchQuery] = useState('')
  const [completed, setCompleted] = useState<Record<string, boolean>>({})
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    s1: true,
    s2: true,
    s3: true,
  })

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ms_word_study_completed')
      if (saved) setCompleted(JSON.parse(saved))
    } catch {
      // ignore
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

  const toggleOpen = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const allExpanded = useMemo(
    () => SECTION_META.every((s) => openSections[s.id]),
    [openSections]
  )

  const handleToggleAll = () => {
    const target = !allExpanded
    const next: Record<string, boolean> = {}
    SECTION_META.forEach((s) => {
      next[s.id] = target
    })
    setOpenSections(next)
  }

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
    return meta.title.toLowerCase().includes(qLower) || meta.keywords.toLowerCase().includes(qLower)
  }

  const isSectionOpen = (id: string) => Boolean(openSections[id] || qLower)

  const ChapterCard = ({
    id,
    num,
    title,
    children,
  }: {
    id: string
    num: number
    title: string
    children: React.ReactNode
  }) => {
    if (!matchesSection(id)) return null
    const open = isSectionOpen(id)

    return (
      <section id={id} className="bg-[#121212] rounded-2xl border border-[#262626] overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 bg-[#161616] border-b border-[#222]">
          <button
            type="button"
            onClick={() => toggleOpen(id)}
            className="flex-1 flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-xs font-bold shrink-0">
              {num}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#FAFAFA]">{title}</span>
            <span className="text-xs text-[#71717A] ml-1">{open ? '▾' : '▸'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDone(id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 cursor-pointer ${
              completed[id]
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50'
                : 'bg-[#1A1A1A] text-[#A1A1AA] border-[#2C2C2C] hover:text-white'
            }`}
          >
            {completed[id] ? '✓ पढ़ा हुआ' : 'Mark Read'}
          </button>
        </div>

        {open && <div className="p-4 sm:p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-3">{children}</div>}
      </section>
    )
  }

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-[#162747] via-[#172136] to-[#121212] rounded-2xl border border-blue-800/40 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Microsoft Word – आसान व विस्तृत नोट्स (Easy Detailed Notes)
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/80 mt-1">
              बिल्कुल आसान हिंदी + English में उदाहरण, स्टेप्स, शॉर्टकट और परीक्षा पॉइंट्स के साथ पूरी तैयारी।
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
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">आसान भाषा + उदाहरण</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-blue-100">21 Detailed Chapters + 27 Quick Concepts</span>
        </div>

        <div className="pt-1 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-blue-200">
            <span>Study Progress: {completedCount} / {SECTION_META.length} अध्याय</span>
            <span className="font-mono font-bold">{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-[#121212] rounded-2xl border border-[#262626] p-2">
        <button
          type="button"
          onClick={() => setActiveTab('easy')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'easy' ? 'bg-blue-600 text-white shadow-xs' : 'bg-[#181818] text-[#A1A1AA] hover:text-white'
          }`}
        >
          📖 Easy Detailed Notes (21 Chapters)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('part2')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'part2'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-[#181818] text-[#A1A1AA] hover:text-white'
          }`}
        >
          📚 Part 2: Bilingual Notes &amp; 82 Shortcuts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('concepts')}
          className={`flex-1 min-w-[160px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'concepts'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-[#181818] text-[#A1A1AA] hover:text-white'
          }`}
        >
          ⚡ Quick Concept Notes (27 Topics)
        </button>
      </div>

      {activeTab === 'concepts' ? (
        <MSWordConceptNotes />
      ) : activeTab === 'part2' ? (
        <MSWordPart2Notes />
      ) : (
        <>
          {/* Search + Expand/Collapse All + Quick Jump */}
          <div className="bg-[#121212] rounded-2xl border border-[#262626] p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="🔎 कोई भी टॉपिक खोजें… (जैसे: Ribbon, Mail Merge, Table, Shortcut)"
                  className="w-full bg-[#1A1A1A] border border-[#2B2B2B] rounded-xl pl-9 pr-3 py-2 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-hidden focus:border-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleToggleAll}
                className="px-3.5 py-2 rounded-xl bg-[#1B1B1B] hover:bg-[#252525] border border-[#303030] text-xs font-semibold text-white cursor-pointer"
              >
                {allExpanded ? '▴ सब बंद करें' : '▾ सब खोलें (Expand All)'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SECTION_META.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setOpenSections((prev) => ({ ...prev, [s.id]: true }))}
                  className={`px-2 py-1 rounded-lg text-[11px] border transition-colors ${
                    completed[s.id]
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
                      : 'bg-[#181818] text-[#A1A1AA] border-[#262626] hover:text-white'
                  }`}
                >
                  {s.num}. {s.title.split('(')[0].trim()}
                </a>
              ))}
            </div>
          </div>

          {/* 1 */}
          <ChapterCard id="s1" num={1} title="MS Word क्या है? (आसान परिचय)">
            <SimpleBox title="आसान भाषा में मतलब:">
              MS Word एक डिजिटल कॉपी-पेन जैसा <b>Word Processing Software</b> है, जिसमें आप चिट्ठी (Letter), रिज़्यूमे (Resume), आवेदन (Application), रिपोर्ट और पूरी किताब तक टाइप व डिज़ाइन कर सकते हैं।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-xs">
              <li><b>किसने बनाया?</b> <b>Charles Simonyi</b> और <b>Richard Brodie</b> ने 1983 में (कंपनी: <b>Microsoft</b>)।</li>
              <li><b>WYSIWYG:</b> इसका मतलब है <i>&quot;What You See Is What You Get&quot;</i> — यानी स्क्रीन पर जैसा दिखेगा, प्रिंट निकालने पर भी बिल्कुल वैसा ही छपेगा।</li>
              <li><b>File Extension:</b> नई फाइलें <code className="text-amber-300">.docx</code> में सेव होती हैं (2003 तक <code className="text-amber-300">.doc</code> थी)।</li>
              <li><b>सबसे छोटी इकाई:</b> Document की सबसे छोटी इकाई <b>Character (अक्षर)</b> होती है।</li>
            </ul>
            <ExamTip>Word = Word Processor | Excel = Spreadsheet | PowerPoint = Presentation | Access = Database। (Excel वर्ड प्रोसेसर नहीं है!)</ExamTip>
          </ChapterCard>

          {/* 2 */}
          <ChapterCard id="s2" num={2} title="MS Word का इतिहास (1983 से आज तक)">
            <div className="border-l-2 border-blue-500/70 pl-4 space-y-2 text-xs">
              <div><b className="text-amber-300">1983:</b> Multi-Tool Word (पहली बार जारी)।</div>
              <div><b className="text-blue-300">1989:</b> Word for Windows 1.0 (Windows के लिए पहला संस्करण)।</div>
              <div><b className="text-blue-300">1993:</b> Word 6.0 — AutoCorrect और Templates आए।</div>
              <div><b className="text-blue-300">1995:</b> Word 95 — टाइप करते समय गलत शब्द के नीचे लाल रेखा (Spell-as-you-type)।</div>
              <div><b className="text-amber-300">1997:</b> Word 97 — <code className="text-amber-300">.doc</code> फॉर्मेट व VBA Macros।</div>
              <div><b className="text-amber-300">2007:</b> <b>सबसे बड़ा बदलाव!</b> Menu की जगह <b>Ribbon</b> आया और <code className="text-amber-300">.docx</code> शुरू हुआ।</div>
              <div><b className="text-blue-300">2010:</b> File tab (Backstage View), Navigation Pane और Screenshot।</div>
              <div><b className="text-blue-300">2013–2016:</b> Read Mode, PDF खोलकर Edit करना (PDF Reflow), Tell Me बॉक्स, Real-time Co-authoring।</div>
              <div><b className="text-blue-300">2021–365:</b> Dark Mode, बोलकर टाइप (Dictate), नया डिफ़ॉल्ट फॉन्ट <b>Aptos</b> और AI <b>Copilot</b>।</div>
            </div>
          </ChapterCard>

          {/* 3 */}
          <ChapterCard id="s3" num={3} title="2007 से पहले और बाद में क्या बदला?">
            <SimpleBox title="याद रखने का आसान तरीका:">
              Word 2003 तक ऊपर छोटे-छोटे <b>Menus (File, Edit, View...)</b> आते थे। Word 2007 में इनकी जगह बड़ा <b>Ribbon</b> (बड़े बटन और ग्रुप) आ गया।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>2007 में नया आया:</b> Ribbon, Office Button, <code className="text-amber-300">.docx</code>, Quick Access Toolbar, Live Preview, Mini Toolbar, SmartArt, Equation, Cover Page।</li>
              <li><b>2007 से पहले भी थे:</b> Spell Check, Find &amp; Replace, Mail Merge, Tables, Drop Cap, WordArt, Footnote/Endnote, Macros।</li>
            </ul>
          </ChapterCard>

          {/* 4 */}
          <ChapterCard id="s4" num={4} title="हर वर्ज़न के मुख्य नए फीचर">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626]"><b className="text-blue-300">Word 2007:</b> Ribbon, .docx, SmartArt, Live Preview</div>
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626]"><b className="text-blue-300">Word 2010:</b> File Tab (Backstage), Navigation Pane, Screenshot</div>
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626]"><b className="text-blue-300">Word 2013:</b> Read Mode, PDF Reflow, Cloud Save</div>
              <div className="p-3 rounded-xl bg-[#171717] border border-[#262626]"><b className="text-blue-300">Word 2016–365:</b> Tell Me, Co-authoring, Dark Mode, Aptos</div>
            </div>
            <NoteBox>Default Font: 2003 में <b>Times New Roman</b> → 2007–2019 में <b>Calibri (11 pt)</b> → नए 365 में <b>Aptos</b>।</NoteBox>
          </ChapterCard>

          {/* 5 */}
          <ChapterCard id="s5" num={5} title="Word शुरू करना और स्क्रीन के भाग">
            <SimpleBox title="खोलने का शॉर्टकट तरीका:">
              कीबोर्ड पर <Kbd>Win + R</Kbd> दबाएँ, बॉक्स में <code className="text-amber-300">winword</code> लिखें और Enter दबाएँ — Word तुरंत खुल जाएगा।
            </SimpleBox>
            <div className="rounded-xl bg-white p-3 border border-[#2A2A2A] overflow-hidden">
              <img
                src="/images/ms-word-ribbon-diagram.png"
                alt="MS Word Ribbon UI Anatomy Diagram"
                className="w-full h-auto rounded-lg"
              />
              <div className="text-center text-xs text-slate-600 font-medium mt-2">
                चित्र: MS Word Ribbon के सभी मुख्य भाग (Application Menu, Tabs, Groups, Dialog Launcher, Ribbon Gallery, Collapse Button)
              </div>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Title Bar:</b> सबसे ऊपर, फाइल का नाम दिखाती है।</li>
              <li><b>Quick Access Toolbar:</b> ऊपर बाईं तरफ़ (Save, Undo, Redo)।</li>
              <li><b>Ribbon:</b> सभी Tabs और Tools की पट्टी (<Kbd>Ctrl+F1</Kbd> से छिपा/दिखा सकते हैं)।</li>
              <li><b>Status Bar:</b> सबसे नीचे — पेज नंबर, कुल शब्द (Word Count) और Zoom (10%–500%)।</li>
              <li><b>I-beam:</b> टेक्स्ट पर माउस ले जाने पर कर्सर अंग्रेज़ी के &quot;I&quot; जैसा दिखता है।</li>
            </ul>
          </ChapterCard>

          {/* 6 */}
          <ChapterCard id="s6" num={6} title="File के काम: New, Open, Save, Close, Print">
            <SimpleBox title="Save और Save As में अंतर (उदाहरण के साथ):">
              <b>Save (<Kbd>Ctrl+S</Kbd>):</b> उसी फाइल में नया काम जोड़कर सेव करता है।<br />
              <b>Save As (<Kbd>F12</Kbd>):</b> फाइल को <b>नए नाम</b>, <b>नई जगह</b> या <b>PDF</b> जैसे दूसरे फॉर्मेट में सेव करने देता है।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li>नया पेज: <Kbd>Ctrl+N</Kbd> | पुरानी फाइल खोलना: <Kbd>Ctrl+O</Kbd> | प्रिंट: <Kbd>Ctrl+P</Kbd></li>
              <li>केवल वर्तमान फाइल बंद: <Kbd>Ctrl+W</Kbd> | पूरा Word बंद: <Kbd>Alt+F4</Kbd></li>
              <li><b>AutoRecover:</b> अगर अचानक बिजली चली जाए तो Word हर <b>10 मिनट</b> में सेव की गई अस्थायी कॉपी से फाइल बचा लेता है।</li>
            </ul>
          </ChapterCard>

          {/* 7 */}
          <ChapterCard id="s7" num={7} title="टाइपिंग, Select करना और Editing">
            <SimpleBox title="माउस से तेज़ Selection ट्रिक्स:">
              • शब्द पर <b>2 बार क्लिक (Double-click)</b> = पूरा शब्द Select।<br />
              • पैराग्राफ पर <b>3 बार क्लिक (Triple-click)</b> = पूरा पैराग्राफ Select।<br />
              • <Kbd>Ctrl + Click</Kbd> किसी वाक्य में = पूरा वाक्य Select।<br />
              • <Kbd>Ctrl + A</Kbd> = पूरा डॉक्युमेंट Select।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Word Wrap:</b> लाइन भरने पर शब्द अपने-आप अगली लाइन में चले जाते हैं, Enter दबाने की ज़रूरत नहीं।</li>
              <li><b>Cut (<Kbd>Ctrl+X</Kbd>) vs Copy (<Kbd>Ctrl+C</Kbd>):</b> Cut पुरानी जगह से हटाकर ले जाता है; Copy उसकी नकल बनाता है। (Paste: <Kbd>Ctrl+V</Kbd>)।</li>
              <li><b>Undo (<Kbd>Ctrl+Z</Kbd>) / Redo (<Kbd>Ctrl+Y</Kbd>):</b> गलती सुधारने के लिए (~100 स्टेप तक Undo)।</li>
              <li><b>Delete vs Backspace:</b> <Kbd>Delete</Kbd> कर्सर के <b>दाईं</b> ओर का अक्षर हटाता है; <Kbd>Backspace</Kbd> <b>बाईं</b> ओर का।</li>
            </ul>
          </ChapterCard>

          {/* 8 */}
          <ChapterCard id="s8" num={8} title="Home Tab – Font को सुंदर बनाना">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Bold (<Kbd>Ctrl+B</Kbd>), Italic (<Kbd>Ctrl+I</Kbd>), Underline (<Kbd>Ctrl+U</Kbd>)</b>।</li>
              <li><b>Subscript (<Kbd>Ctrl+=</Kbd>):</b> नीचे छोटा अक्षर जैसे H₂O | <b>Superscript (<Kbd>Ctrl+Shift+=</Kbd>):</b> ऊपर छोटा अक्षर जैसे x²।</li>
              <li><b>Change Case (<Kbd>Shift+F3</Kbd>):</b> अक्षरों को CAPITAL या small में बदलना।</li>
              <li><b>Format Painter:</b> एक जगह का डिज़ाइन दूसरी जगह कॉपी करना। <b>Double-click</b> करने पर बार-बार लगा सकते हैं।</li>
              <li><b>Clear All Formatting (<Kbd>Ctrl+Space</Kbd>):</b> सारा रंग-डिज़ाइन हटाकर सामान्य टेक्स्ट बनाना।</li>
            </ul>
          </ChapterCard>

          {/* 9 */}
          <ChapterCard id="s9" num={9} title="Paragraph, Alignment, Indent, Tab Stops और Styles">
            <SimpleBox title="4 Alignments (टेक्स्ट को पेज पर सेट करना):">
              • <b>Left (<Kbd>Ctrl+L</Kbd>):</b> बाईं तरफ़ बराबर | <b>Center (<Kbd>Ctrl+E</Kbd>):</b> बीच में (Heading के लिए)<br />
              • <b>Right (<Kbd>Ctrl+R</Kbd>):</b> दाईं तरफ़ बराबर | <b>Justify (<Kbd>Ctrl+J</Kbd>):</b> दोनों किनारे बिल्कुल सीधे (अखबार/किताब जैसा)।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Line Spacing:</b> <Kbd>Ctrl+1</Kbd> (Single), <Kbd>Ctrl+5</Kbd> (1.5), <Kbd>Ctrl+2</Kbd> (Double)। Default = <b>1.15</b>।</li>
              <li><b>Hanging Indent (<Kbd>Ctrl+T</Kbd>):</b> पहली लाइन वहीं रहती है, बाकी सभी लाइनें अंदर खिसकती हैं।</li>
              <li><b>Tab Stops (5 प्रकार):</b> Left, Center, Right, Decimal (दशमलव के लिए), Bar। Default = <b>0.5 inch</b>।</li>
              <li><b>Styles:</b> पहले से तय डिज़ाइन (Normal, Heading 1)। <b>Heading Styles</b> से ही अपने-आप विषय-सूची (TOC) बनती है।</li>
            </ul>
          </ChapterCard>

          {/* 10 */}
          <ChapterCard id="s10" num={10} title="Insert Tab – Table, Photo, Header/Footer जोड़ना">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Table:</b> Row व Column का मिलन = <b>Cell</b>। अंतिम Cell में <Kbd>Tab</Kbd> दबाने पर नई Row जुड़ती है। <b>Merge Cells</b> = कई सेल जोड़ना; <b>Split Cells</b> = सेल बाँटना।</li>
              <li><b>Pictures &amp; Shapes:</b> चित्र के चारों ओर टेक्स्ट बहाने के लिए <b>Text Wrapping</b> (Tight, Square, Behind Text)।</li>
              <li><b>SmartArt:</b> प्रोसेस या ट्री डायग्राम (Hierarchy) बनाने के लिए। <b>WordArt:</b> सजावटी टेक्स्ट।</li>
              <li><b>Drop Cap:</b> पैराग्राफ का पहला अक्षर बहुत बड़ा दिखाना (अखबार की तरह)।</li>
              <li><b>Header &amp; Footer:</b> Header = हर पेज के ऊपर; Footer = हर पेज के नीचे (पेज नंबर के लिए)।</li>
              <li><b>Hyperlink (<Kbd>Ctrl+K</Kbd>):</b> किसी वेबसाइट या ईमेल (<code className="text-amber-300">mailto:</code>) का लिंक जोड़ना।</li>
            </ul>
          </ChapterCard>

          {/* 11 */}
          <ChapterCard id="s11" num={11} title="Design & Layout Tab – पेज की पूरी सेटिंग">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Orientation:</b> <b>Portrait</b> (खड़ा पेज, Default) या <b>Landscape</b> (आड़ा/चौड़ा पेज)।</li>
              <li><b>Margins:</b> पेज के चारों तरफ़ की खाली जगह (Normal = <b>1 inch</b>)। <b>Gutter Margin</b> = बाइंडिंग के लिए अतिरिक्त जगह।</li>
              <li><b>Page Size:</b> <b>A4 (8.27 × 11.69 inch / 210 × 297 mm)</b>, Letter (8.5×11), Legal (8.5×14)।</li>
              <li><b>Page Break (<Kbd>Ctrl+Enter</Kbd>):</b> तुरंत नए पेज पर जाना।</li>
              <li><b>Watermark (Design Tab):</b> पेज के पीछे हल्के रंग में &quot;CONFIDENTIAL&quot; या नाम लिखना।</li>
            </ul>
          </ChapterCard>

          {/* 12 */}
          <ChapterCard id="s12" num={12} title="References Tab – विषय-सूची, Footnote व Endnote">
            <SimpleBox title="Footnote और Endnote में अंतर (अक्सर परीक्षा में आता है):">
              • <b>Footnote (<Kbd>Ctrl+Alt+F</Kbd>):</b> किसी शब्द का अर्थ <b>उसी पेज के नीचे</b> लिखना।<br />
              • <b>Endnote (<Kbd>Ctrl+Alt+D</Kbd>):</b> संदर्भ <b>पूरे डॉक्युमेंट के सबसे अंत</b> में लिखना।
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Table of Contents (TOC):</b> किताब के शुरू की विषय-सूची; <Kbd>F9</Kbd> दबाकर Update होती है।</li>
              <li><b>Mark Entry &amp; Index:</b> किताब के अंत में शब्दों की पेज-नंबर सहित सूची।</li>
            </ul>
          </ChapterCard>

          {/* 13 */}
          <ChapterCard id="s13" num={13} title="Mailings Tab – Mail Merge (एक साथ कई पत्र)">
            <SimpleBox title="Mail Merge क्या है? (आसान उदाहरण):">
              मान लीजिए आपको 100 लोगों को शादी का कार्ड या जॉइनिंग लेटर भेजना है। मैटर एक ही है, बस नाम और पता अलग है। <b>Mail Merge</b> 1 मिनट में 100 अलग-अलग नामों वाले पत्र बना देता है!
            </SimpleBox>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>दो मुख्य भाग:</b> (1) <b>Main Document</b> (साझा पत्र) + (2) <b>Data Source</b> (नाम-पते की Excel/Access सूची)।</li>
              <li><b>क्या-क्या बन सकता है?</b> Letters, E-mail, Envelopes, Labels, Directory। (Spreadsheet नहीं बनती!)</li>
            </ul>
          </ChapterCard>

          {/* 14 */}
          <ChapterCard id="s14" num={14} title="Review Tab – Spelling, Comment और Track Changes">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Spelling &amp; Grammar (<Kbd>F7</Kbd>):</b> लाल लहरदार रेखा = वर्तनी (Spelling) की संभावित गलती।</li>
              <li><b>Thesaurus (<Kbd>Shift+F7</Kbd>):</b> शब्दों के पर्यायवाची (Synonyms) और विलोम शब्द देखना।</li>
              <li><b>Track Changes (<Kbd>Ctrl+Shift+E</Kbd>):</b> डॉक्युमेंट में किए गए हर बदलाव को रिकॉर्ड करना, ताकि बाद में Accept या Reject किया जा सके।</li>
              <li><b>Comments (<Kbd>Ctrl+Alt+M</Kbd>):</b> साइड में नोट या सुझाव लिखना।</li>
            </ul>
          </ChapterCard>

          {/* 15 */}
          <ChapterCard id="s15" num={15} title="View Tab – पेज देखने के 5 तरीके और Zoom">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Print Layout (Default):</b> जैसा प्रिंट होगा वैसा दिखता है।</li>
              <li><b>Read Mode:</b> किताब की तरह पढ़ने के लिए (Word 2013 से)।</li>
              <li><b>Web Layout:</b> वेबसाइट के पेज जैसा। <b>Outline:</b> हेडिंग सेट करने के लिए। <b>Draft:</b> बहुत तेज़ टाइपिंग (Header/Footer नहीं दिखते)।</li>
              <li><b>Zoom:</b> न्यूनतम <b>10%</b> से अधिकतम <b>500%</b>।</li>
              <li><b>Navigation Pane:</b> बाईं तरफ़ हेडिंग्स व सर्च रिजल्ट देखने के लिए (Word 2010 से)।</li>
            </ul>
          </ChapterCard>

          {/* 16 */}
          <ChapterCard id="s16" num={16} title="Printing (कागज़ पर छपाई की सेटिंग)">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><Kbd>Ctrl+P</Kbd> (या <Kbd>Ctrl+F2</Kbd> Print Preview) से प्रिंट स्क्रीन खुलती है।</li>
              <li><b>Pages Box में <code className="text-amber-300">1-3, 5</code>:</b> इसका मतलब है पेज 1, 2, 3 और 5 प्रिंट होंगे (पेज 4 नहीं)।</li>
              <li><b>Collate:</b> अगर 2 कॉपी निकालनी हैं तो पहले पूरा सेट (1,2,3) फिर दूसरा सेट (1,2,3) छपेगा।</li>
              <li><b>Duplex:</b> कागज़ के दोनों तरफ़ (आगे-पीछे) छपाई।</li>
            </ul>
          </ChapterCard>

          {/* 17 */}
          <ChapterCard id="s17" num={17} title="Security, Password और Macro (VBA)">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Password लगाना:</b> File → Info → Protect Document → Encrypt with Password।</li>
              <li><b>Document Inspector:</b> फाइल भेजने से पहले छिपा डेटा (लेखक का नाम, कमेंट्स) हटाने के लिए।</li>
              <li><b>Macro (<Kbd>Alt+F8</Kbd>):</b> बार-बार होने वाले काम को रिकॉर्ड करके एक क्लिक में चलाना। भाषा: <b>VBA (Visual Basic for Applications)</b>।</li>
              <li>मैक्रो वाली फाइल <code className="text-amber-300">.docm</code> में सेव होती है।</li>
            </ul>
          </ChapterCard>

          {/* 18 */}
          <ChapterCard id="s18" num={18} title="Word में हिंदी टाइपिंग (Mangal vs Kruti Dev)">
            <SimpleBox title="सरल अंतर:">
              • <b>Mangal (Unicode):</b> आधुनिक मानक — इंटरनेट, मोबाइल और हर कंप्यूटर पर सही दिखता है (सर्च भी होता है)।<br />
              • <b>Kruti Dev / DevLys (Legacy):</b> पुराने टाइपराइटर फॉन्ट — दूसरे कंप्यूटर में तभी दिखेंगे जब उसमें भी वही फॉन्ट इंस्टॉल हो।<br />
              • भारत सरकार का मानक कीबोर्ड लेआउट: <b>InScript</b>।
            </SimpleBox>
          </ChapterCard>

          {/* 19 */}
          <ChapterCard id="s19" num={19} title="Shortcut Cheat Sheet (एक नज़र में)">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">File</div><div><Kbd>Ctrl+N</Kbd> नया · <Kbd>Ctrl+O</Kbd> खोलो · <Kbd>Ctrl+S</Kbd> सेव · <Kbd>F12</Kbd> Save As · <Kbd>Ctrl+P</Kbd> प्रिंट · <Kbd>Ctrl+W</Kbd> बंद · <Kbd>Alt+F4</Kbd> Exit</div></div>
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Edit</div><div><Kbd>Ctrl+X/C/V</Kbd> · <Kbd>Ctrl+Z</Kbd> Undo · <Kbd>Ctrl+Y/F4</Kbd> Redo · <Kbd>Ctrl+A</Kbd> Select All · <Kbd>Ctrl+F/H</Kbd> Find/Replace</div></div>
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Format</div><div><Kbd>Ctrl+B/I/U</Kbd> · <Kbd>Ctrl+E/L/R/J</Kbd> · <Kbd>Ctrl+D</Kbd> Font · <Kbd>Shift+F3</Kbd> Case · <Kbd>Ctrl+Shift+C/V</Kbd></div></div>
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Insert</div><div><Kbd>Ctrl+K</Kbd> Link · <Kbd>Ctrl+Enter</Kbd> Page Break · <Kbd>Alt+Shift+D/T</Kbd> Date/Time · <Kbd>Ctrl+Alt+C/T/R</Kbd> ©/™/®</div></div>
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Check</div><div><Kbd>F7</Kbd> Spelling · <Kbd>Shift+F7</Kbd> Thesaurus · <Kbd>Ctrl+Shift+G</Kbd> Word Count · <Kbd>F1</Kbd> Help · <Kbd>F5</Kbd> Go To · <Kbd>F9</Kbd> Update</div></div>
              <div className="p-3 rounded-xl bg-[#181818] border border-[#262626] space-y-1"><div className="font-bold text-blue-300">Review</div><div><Kbd>Ctrl+Shift+E</Kbd> Track Changes · <Kbd>Ctrl+Alt+M</Kbd> Comment · <Kbd>Ctrl+Alt+F/D</Kbd> Footnote/Endnote</div></div>
            </div>
          </ChapterCard>

          {/* 20 */}
          <ChapterCard id="s20" num={20} title="परीक्षा के लिए Quick Revision (One-Liners)">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li>Default extension: <b>.docx</b> (2003 तक <b>.doc</b>) | Template: <b>Normal.dotm</b> (.dotx)।</li>
              <li><b>Ribbon</b> = Word 2007 | <b>Backstage</b> = 2010 | <b>Read Mode</b> = 2013 | <b>Tell Me</b> = 2016।</li>
              <li>Default View: <b>Print Layout</b> | Orientation: <b>Portrait</b> | Font: <b>Calibri 11 pt</b> (365 में Aptos)।</li>
              <li>Zoom सीमा: <b>10%–500%</b> | Font Size: <b>1–1638 pt</b> | 1 inch = <b>72 points</b> | AutoRecover: <b>10 मिनट</b>।</li>
              <li>Office Clipboard: <b>24 आइटम</b> | Undo levels: <b>~100</b> | Default Tab Stop: <b>0.5 inch</b>।</li>
            </ul>
          </ChapterCard>

          {/* 21 */}
          <ChapterCard id="s21" num={21} title="खास Terms और Extra Shortcuts">
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] leading-relaxed">
              <li><b>Widow / Orphan:</b> पैराग्राफ की अंतिम लाइन अगले पेज पर अकेली = <b>Widow</b>; पहली लाइन पेज के नीचे अकेली = <b>Orphan</b>।</li>
              <li><b>Compatibility Mode:</b> पुरानी <code className="text-amber-300">.doc</code> फाइल खोलने पर टाइटल बार में दिखता है।</li>
              <li><b>ScreenTip:</b> माउस ले जाने पर दिखने वाला छोटा विवरण | <b>Dialog Box Launcher:</b> ग्रुप के कोने का तीर।</li>
              <li><Kbd>Ctrl+Shift+D</Kbd> Double underline | <Kbd>Ctrl+Shift+W</Kbd> केवल शब्दों को underline | <Kbd>Ctrl+Q</Kbd> पैराग्राफ फॉर्मेटिंग हटाना।</li>
              <li><Kbd>Ctrl+F6</Kbd> अगली खुली Word विंडो | <Kbd>Shift+F5</Kbd> पिछली एडिटिंग जगह | <Kbd>Ctrl+Shift+F9</Kbd> Hyperlink हटाना।</li>
            </ul>
          </ChapterCard>
        </>
      )}
    </div>
  )
}

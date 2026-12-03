'use client'

import React, { useState, useMemo } from 'react'
import { Icons } from '@/components/admin/Icons'

const CONCEPT_SECTIONS = [
  { id: 'c1', num: 1, title: 'Basics & History', keywords: 'charles simonyi 1983 wysiwyg word wrap character' },
  { id: 'c2', num: 2, title: 'Window / Interface', keywords: 'title bar quick access toolbar ribbon file tab status bar ruler i-beam screentip contextual' },
  { id: 'c3', num: 3, title: 'File Formats & Extensions', keywords: 'docx doc docm dotx rtf txt pdf normal.dotm compatibility mode' },
  { id: 'c4', num: 4, title: 'Save, Open, Close, Recovery', keywords: 'save as autorecover autosave co-authoring undo levels' },
  { id: 'c5', num: 5, title: 'Ribbon Tabs - कौन सा option कहाँ', keywords: 'home insert design layout references mailings review view developer' },
  { id: 'c6', num: 6, title: 'Keyboard Shortcuts (Ctrl combinations)', keywords: 'ctrl shortcuts file edit character paragraph insert review' },
  { id: 'c7', num: 7, title: 'Function Keys', keywords: 'f1 f4 f5 f7 f8 f9 f12 alt f8 f11 insert keytips' },
  { id: 'c8', num: 8, title: 'Selection & Navigation', keywords: 'double click triple click margin navigation pane delete backspace' },
  { id: 'c9', num: 9, title: 'Font / Character Formatting', keywords: 'calibri aptos change case clear formatting highlight shrink font format painter wordart drop cap' },
  { id: 'c10', num: 10, title: 'Paragraph Formatting', keywords: 'left center right justify 1.15 indent hanging tab stops decimal bullets sort borders widow orphan' },
  { id: 'c11', num: 11, title: 'Styles, Themes, Templates', keywords: 'styles heading themes template quick parts autotext table styles' },
  { id: 'c12', num: 12, title: 'Clipboard, Paste, Find & Replace', keywords: 'clipboard 24 items keep text only merge formatting replace all' },
  { id: 'c13', num: 13, title: 'Proofing (Spell, Grammar, AutoCorrect)', keywords: 'red wavy ignore all add to dictionary autocorrect smart quotes thesaurus word count translate' },
  { id: 'c14', num: 14, title: 'Tables', keywords: 'cell tab move handle merge split autofit shading repeat header rows sum above convert text' },
  { id: 'c15', num: 15, title: 'Insert Tab Features', keywords: 'picture crop smartart chart screenshot text box wordart equation symbol cover page mailto bookmark' },
  { id: 'c16', num: 16, title: 'Page Setup & Layout', keywords: 'portrait landscape margin gutter mirror a4 legal columns section breaks hyphenation 72 points' },
  { id: 'c17', num: 17, title: 'Header, Footer, Page Number', keywords: 'different first page odd even link to previous format page numbers footnote endnote' },
  { id: 'c18', num: 18, title: 'References Tab', keywords: 'toc footnote endnote apa mla caption mark entry index cross-reference f9' },
  { id: 'c19', num: 19, title: 'Review & Track Changes', keywords: 'track changes all simple no markup original compare combine delete all comments restrict editing' },
  { id: 'c20', num: 20, title: 'Views & Zoom', keywords: 'print layout read mode web layout outline draft zoom 10% 500% split arrange all side by side' },
  { id: 'c21', num: 21, title: 'Mail Merge', keywords: 'mailings main document data source excel access outlook preview results finish merge envelopes labels' },
  { id: 'c22', num: 22, title: 'Printing', keywords: 'ctrl+p print preview 1-3, 5 collate pages per sheet duplex' },
  { id: 'c23', num: 23, title: 'Security & Protection', keywords: 'encrypt password open modify mark as final restrict editing document inspector content controls' },
  { id: 'c24', num: 24, title: 'Macros & Developer', keywords: 'macro recorder alt+f8 alt+f11 vba developer tab docm' },
  { id: 'c25', num: 25, title: 'Hindi Typing', keywords: 'unicode mangal kruti dev devlys chanakya inscript' },
  { id: 'c26', num: 26, title: 'Important Numbers & Defaults', keywords: 'defaults 11 pt 1 inch 1.15 0.5 inch 10 minutes 1638 pt 24 items 100 72 points 1983 2007' },
  { id: 'c27', num: 27, title: 'Full Forms & Terms', keywords: 'rtf vba wysiwyg docx mail merge caps lock overtype' },
]

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-block px-1.5 py-0.5 text-xs font-mono bg-[#1E293B] text-blue-200 border border-[#334155] border-b-2 rounded-md whitespace-nowrap">
    {children}
  </kbd>
)

export default function MSWordConceptNotes() {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()

  const show = (id: string) => {
    if (!q) return true
    const sec = CONCEPT_SECTIONS.find((s) => s.id === id)
    if (!sec) return true
    return sec.title.toLowerCase().includes(q) || sec.keywords.toLowerCase().includes(q)
  }

  const Heading = ({ id, num, title }: { id: string; num: number; title: string }) => (
    <h3 id={id} className="text-base font-bold text-white flex items-center gap-2 pb-2 mb-3 border-b border-[#262626]">
      <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-xs font-mono">{num}</span>
      <span>{title}</span>
    </h3>
  )

  const Table = ({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) => (
    <div className="overflow-x-auto my-2">
      <table className="w-full text-xs sm:text-sm border-collapse border border-[#2A2A2A]">
        <thead>
          <tr className="bg-[#1A2438] text-blue-200">
            {headers.map((h, i) => (
              <th key={i} className="border border-[#2A2A2A] p-2 text-left whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="odd:bg-[#151515]">
              {r.map((c, j) => (
                <td key={j} className="border border-[#2A2A2A] p-2 align-top">{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Intro & Search */}
      <div className="bg-[#121212] rounded-2xl border border-[#262626] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">MS Word – Concept Notes (हिंदी + English)</h2>
            <p className="text-xs text-[#A1A1AA]">सभी MCQs को topic-wise quick revision concept notes में बदला गया है।</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
            27 Topics
          </span>
        </div>

        <div className="relative">
          <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔎 Concept खोजें… (जैसे: F9, Tab stops, Widow, AutoRecover, Mail Merge)"
            className="w-full bg-[#1A1A1A] border border-[#2B2B2B] rounded-xl pl-9 pr-3 py-2 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-hidden focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CONCEPT_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="px-2 py-1 rounded-lg text-[11px] bg-[#181818] text-[#A1A1AA] border border-[#262626] hover:text-white hover:border-[#3A3A3A]"
            >
              {s.num}. {s.title.split('-')[0].split('(')[0].trim()}
            </a>
          ))}
        </div>
      </div>

      {/* 1. Basics & History */}
      {show('c1') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-1.5">
          <Heading id="c1" num={1} title="Basics & History" />
          <ul className="list-disc pl-5 space-y-1">
            <li>MS Word = <b>Word Processing program</b> (Application software). Documents बनाना, edit, format करना।</li>
            <li>Developer company: <b>Microsoft</b>. Inventor (exam answer): <b>Charles Simonyi</b> (with Richard Brodie), 1983 में पहली बार release।</li>
            <li>Paid software है; Microsoft सिर्फ limited trial / limited free web version देता है।</li>
            <li>Features: text formatting, spell check, templates, tables, mail merge, etc.</li>
            <li>Word processors: WordPad, WordPerfect, LibreOffice Writer (free &amp; open source). <b>Excel word processor नहीं है</b> (spreadsheet है)।</li>
            <li><b>WYSIWYG</b> = What You See Is What You Get (screen पर वैसा दिखता है जैसा print होगा)।</li>
            <li>Document की सबसे छोटी unit: <b>Character</b> (फिर word, sentence, paragraph)।</li>
            <li><b>Word Wrap</b>: line भरने पर text अपने-आप अगली line में चला जाता है (Enter नहीं दबाना पड़ता)।</li>
          </ul>
        </section>
      )}

      {/* 2. Window / Interface */}
      {show('c2') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c2" num={2} title="Window / Interface" />
          <Table
            headers={['Part', 'Work']}
            rows={[
              ['Title bar', 'सबसे ऊपर, document और application का नाम दिखाती है'],
              ['Quick Access Toolbar', 'ऊपर बाईं ओर (Ribbon के ऊपर): Save, Undo, Redo। End के drop-down arrow से customize'],
              ['Ribbon', 'Tabs + Groups + Commands। पहली बार Word 2007 में आया (menus/toolbars की जगह)'],
              ['File tab', 'Backstage view खोलता है: Info, New, Open, Save, Print, Options'],
              ['Status bar', 'नीचे: page number, word count, language, zoom control'],
              ['Ruler', 'Text/graphics align करना; indent, margins, tab stops सेट करना (View → Ruler)'],
              ['Insertion point', 'Blinking vertical line (cursor) - जहाँ अगला character आएगा'],
              ['Mouse pointer', 'Text पर I-beam shape का'],
              ['Dialog Box Launcher', 'Group के corner का छोटा तीर - पूरा dialog box खोलता है'],
              ['ScreenTip', 'Command पर pointer रखने पर दिखने वाला छोटा description'],
              ['Contextual tabs', 'Object select करने पर ही दिखते हैं (Picture Format, Table Design/Layout)'],
              ['Gridlines', 'Objects align करने की screen guide lines (print नहीं होती)'],
            ]}
          />
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>Ribbon collapse/expand: <Kbd>Ctrl + F1</Kbd>। Ribbon customize: <b>File → Options → Customize Ribbon</b>।</li>
            <li><Kbd>Alt</Kbd> दबाने पर Ribbon पर <b>KeyTips</b> दिखते हैं। Word Options: <b>File → Options</b>।</li>
            <li>Default view: <b>Print Layout</b>। Default Style: <b>Normal</b>।</li>
          </ul>
        </section>
      )}

      {/* 3. File Formats & Extensions */}
      {show('c3') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c3" num={3} title="File Formats & Extensions" />
          <Table
            headers={['Extension', 'Meaning']}
            rows={[
              [<span key="1" className="font-mono text-amber-300">.docx</span>, 'Word 2007+ default (Open XML based, zip package)'],
              [<span key="2" className="font-mono text-amber-300">.doc</span>, 'Word 97-2003 (Compatibility Mode में खुलता है)'],
              [<span key="3" className="font-mono text-amber-300">.docm</span>, 'Macro-enabled document'],
              [<span key="4" className="font-mono text-amber-300">.dotx</span>, 'Word template (macro-enabled: .dotm)'],
              [<span key="5" className="font-mono text-amber-300">.rtf</span>, 'Rich Text Format - basic formatting बचाता है। WordPad का default'],
              [<span key="6" className="font-mono text-amber-300">.txt</span>, 'Plain text (Notepad)'],
              [<span key="7" className="font-mono text-amber-300">.pdf</span>, 'File → Save As / Export → PDF'],
            ]}
          />
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><b>Normal.dotm</b> = हर नए blank document का default template (Word 2003 में Normal.dot)। .docx Word <b>2007</b> में शुरू हुआ।</li>
            <li><b>Compatibility Mode</b> (title bar में): document पुराने format का है, कुछ नई features बंद।</li>
          </ul>
        </section>
      )}

      {/* 4. Save, Open, Close, Recovery */}
      {show('c4') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
          <Heading id="c4" num={4} title="Save, Open, Close, Recovery" />
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Save</b>: वही file update करता है। <b>Save As</b>: नया name / location / format चुनने देता है।</li>
            <li><b>AutoRecover</b>: default हर <b>10 minute</b> में; crash/power failure के बाद Document Recovery pane में unsaved copies।</li>
            <li><b>AutoSave (Microsoft 365)</b>: OneDrive/SharePoint में saved file के changes लगातार अपने-आप save।</li>
            <li><b>Co-authoring (Share)</b>: कई लोग एक ही cloud document एक साथ edit कर सकते हैं।</li>
            <li><Kbd>Ctrl+W</Kbd> = current document window बंद। <Kbd>Alt+F4</Kbd> = पूरा Word बंद (exit)। Undo levels (default): लगभग <b>100</b>।</li>
          </ul>
        </section>
      )}

      {/* 5. Ribbon Tabs */}
      {show('c5') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c5" num={5} title="Ribbon Tabs - कौन सा option कहाँ" />
          <Table
            headers={['Tab', 'मुख्य features']}
            rows={[
              ['Home', 'Clipboard, Font, Paragraph (alignment, bullets, numbering, multilevel list, sort, ¶, borders, shading, line spacing, indent), Styles, Editing (Find/Replace), Change Case, Clear All Formatting, Format Painter, Highlight Color'],
              ['Insert', 'Table, Picture, Shapes, SmartArt, Chart, Screenshot, Hyperlink, Bookmark, Cross-reference (Links group), Header/Footer/Page Number, Text Box, WordArt, Drop Cap, Date & Time, Symbol, Equation, Cover Page, Blank Page, Page Break, Comment'],
              ['Design', 'Themes, Colors, Fonts, Effects, Watermark, Page Color, Page Borders'],
              ['Layout / Page Layout', 'Margins, Orientation, Size, Columns, Breaks, Line Numbers, Hyphenation, Text Direction, Arrange group (Bring to Front, Send to Back, Align, Group), Wrap Text'],
              ['References', 'Table of Contents, Footnote, Endnote, Citations & Bibliography, Insert Caption, Mark Entry, Insert Index, Cross-reference'],
              ['Mailings', 'Mail Merge, Envelopes, Labels (Create group), Preview Results'],
              ['Review', 'Proofing (Spelling & Grammar, Thesaurus, Word Count), Language, Translate, Comments (New Comment, Delete), Track Changes, Accept/Reject, Compare/Combine, Protect/Restrict Editing'],
              ['View', 'Views (Print Layout, Read Mode, Web Layout, Outline, Draft), Show (Ruler, Gridlines, Navigation Pane), Zoom, Window (New Window, Arrange All, Split, View Side by Side, Switch Windows), Macros'],
              ['Developer', 'Macros, Content Controls, Add-ins (default में hidden; Options से enable)'],
            ]}
          />
          <p className="text-xs text-[#A1A1AA]">Page Layout tab नाम Word 2007/2010 में था; नए versions में <b>Layout</b>। Table select करने पर contextual tabs: <b>Table Design</b> और <b>Layout</b>।</p>
        </section>
      )}

      {/* 6. Keyboard Shortcuts */}
      {show('c6') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-3">
          <Heading id="c6" num={6} title="Keyboard Shortcuts (Ctrl combinations)" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="font-semibold text-blue-300 text-xs mb-1">File &amp; Edit</div>
              <Table
                headers={['Shortcut', 'Work']}
                rows={[
                  [<Kbd key="n">Ctrl + N</Kbd>, 'New document'],
                  [<Kbd key="o">Ctrl + O</Kbd>, 'Open document'],
                  [<Kbd key="s">Ctrl + S</Kbd>, 'Save'],
                  [<Kbd key="p">Ctrl + P / Ctrl + F2</Kbd>, 'Print / Print Preview'],
                  [<Kbd key="w">Ctrl + W</Kbd>, 'Current window close'],
                  [<Kbd key="a">Ctrl + A</Kbd>, 'Select All'],
                  [<Kbd key="c">Ctrl + C / X / V</Kbd>, 'Copy / Cut / Paste'],
                  [<Kbd key="av">Ctrl + Alt + V</Kbd>, 'Paste Special'],
                  [<Kbd key="z">Ctrl + Z</Kbd>, 'Undo'],
                  [<Kbd key="y">Ctrl + Y (या F4)</Kbd>, 'Redo / Repeat last action'],
                  [<Kbd key="f">Ctrl + F</Kbd>, 'Find (Navigation Pane)'],
                  [<Kbd key="h">Ctrl + H</Kbd>, 'Find & Replace (Replace tab)'],
                  [<Kbd key="g">Ctrl + G (या F5)</Kbd>, 'Go To'],
                  [<Kbd key="k">Ctrl + K</Kbd>, 'Insert Hyperlink'],
                  [<Kbd key="f9">Ctrl + Shift + F9</Kbd>, 'Hyperlink/field unlink (remove)'],
                  [<Kbd key="cl">Ctrl + Click</Kbd>, 'Hyperlink follow करना'],
                ]}
              />
            </div>
            <div>
              <div className="font-semibold text-blue-300 text-xs mb-1">Character Formatting</div>
              <Table
                headers={['Shortcut', 'Work']}
                rows={[
                  [<Kbd key="b">Ctrl + B / I / U</Kbd>, 'Bold / Italic / Underline'],
                  [<Kbd key="sd">Ctrl + Shift + D</Kbd>, 'Double underline'],
                  [<Kbd key="sw">Ctrl + Shift + W</Kbd>, 'Word-only underline (spaces नहीं)'],
                  [<Kbd key="d">Ctrl + D (Ctrl+Shift+F)</Kbd>, 'Font dialog box'],
                  [<Kbd key="gt">Ctrl + Shift + &gt; / &lt;</Kbd>, 'Font size next larger / smaller'],
                  [<Kbd key="br">Ctrl + ] / [</Kbd>, 'Font size 1 point बढ़ाना / घटाना'],
                  [<Kbd key="eq">Ctrl + =</Kbd>, 'Subscript (H₂O)'],
                  [<Kbd key="seq">Ctrl + Shift + =</Kbd>, 'Superscript (x²)'],
                  [<Kbd key="sa">Ctrl + Shift + A</Kbd>, 'ALL CAPS'],
                  [<Kbd key="sk">Ctrl + Shift + K</Kbd>, 'Small Caps'],
                  [<Kbd key="sf3">Shift + F3</Kbd>, 'Case toggle (UPPER / lower / Sentence)'],
                  [<Kbd key="sp">Ctrl + Space</Kbd>, 'Manual character formatting हटाना'],
                  [<Kbd key="scv">Ctrl + Shift + C / V</Kbd>, 'Copy formatting / Paste formatting'],
                  [<Kbd key="nbsp">Ctrl + Shift + Space</Kbd>, 'Non-breaking space'],
                  [<Kbd key="s8">Ctrl + Shift + 8</Kbd>, 'Non-printing characters / ¶ show-hide'],
                ]}
              />
            </div>
            <div>
              <div className="font-semibold text-blue-300 text-xs mb-1">Paragraph Formatting</div>
              <Table
                headers={['Shortcut', 'Work']}
                rows={[
                  [<Kbd key="l">Ctrl + L / E / R / J</Kbd>, 'Left / Center / Right / Justify'],
                  [<Kbd key="125">Ctrl + 1 / 2 / 5</Kbd>, 'Single / Double / 1.5 line spacing'],
                  [<Kbd key="m">Ctrl + M</Kbd>, 'Left indent बढ़ाना (Ctrl+Shift+M घटाना)'],
                  [<Kbd key="t">Ctrl + T</Kbd>, 'Hanging indent बनाना (Ctrl+Shift+T घटाना)'],
                  [<Kbd key="q">Ctrl + Q</Kbd>, 'Manual paragraph formatting हटाना'],
                  [<Kbd key="sl">Ctrl + Shift + L</Kbd>, 'Bullet list'],
                  [<Kbd key="sn">Ctrl + Shift + N</Kbd>, 'Normal style'],
                  [<Kbd key="ca1">Ctrl + Alt + 1 / 2</Kbd>, 'Heading 1 / Heading 2'],
                ]}
              />
            </div>
            <div>
              <div className="font-semibold text-blue-300 text-xs mb-1">Insert / Review</div>
              <Table
                headers={['Shortcut', 'Work']}
                rows={[
                  [<Kbd key="ce">Ctrl + Enter</Kbd>, 'Page break'],
                  [<Kbd key="cse">Ctrl + Shift + Enter</Kbd>, 'Column break (table में: table split)'],
                  [<Kbd key="se">Shift + Enter</Kbd>, 'Line break (नया paragraph नहीं)'],
                  [<Kbd key="asd">Alt + Shift + D</Kbd>, 'Current date insert'],
                  [<Kbd key="cac">Ctrl + Alt + C</Kbd>, '© copyright'],
                  [<Kbd key="cat">Ctrl + Alt + T / R</Kbd>, '™ trademark / ® registered'],
                  [<Kbd key="caf">Ctrl + Alt + F / D</Kbd>, 'Footnote / Endnote'],
                  [<Kbd key="cam">Ctrl + Alt + M</Kbd>, 'Comment insert'],
                  [<Kbd key="cshe">Ctrl + Shift + E</Kbd>, 'Track Changes on/off'],
                  [<Kbd key="csf5">Ctrl + Shift + F5</Kbd>, 'Bookmark dialog'],
                  [<Kbd key="csg">Ctrl + Shift + G</Kbd>, 'Word Count dialog'],
                ]}
              />
            </div>
          </div>
        </section>
      )}

      {/* 7. Function Keys */}
      {show('c7') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
          <Heading id="c7" num={7} title="Function Keys" />
          <Table
            headers={['Key', 'Work']}
            rows={[
              [<Kbd key="1">F1</Kbd>, 'Help pane'],
              [<Kbd key="2">Shift + F1</Kbd>, 'Reveal Formatting'],
              [<Kbd key="3">F4</Kbd>, 'Last action repeat'],
              [<Kbd key="4">F5</Kbd>, 'Go To (Ctrl + G)'],
              [<Kbd key="5">Shift + F5</Kbd>, 'पिछली editing location पर वापस'],
              [<Kbd key="6">F7</Kbd>, 'Spelling & Grammar check'],
              [<Kbd key="7">Shift + F7</Kbd>, 'Thesaurus'],
              [<Kbd key="8">F8</Kbd>, 'Extend Selection mode'],
              [<Kbd key="9">F9</Kbd>, 'Selected field update (page number, TOC)'],
              [<Kbd key="10">F12</Kbd>, 'Save As dialog'],
              [<Kbd key="11">Ctrl + F6</Kbd>, 'अगली open document window'],
              [<Kbd key="12">Alt + F4</Kbd>, 'Word बंद'],
              [<Kbd key="13">Alt + F8</Kbd>, 'Macros dialog'],
              [<Kbd key="14">Alt + F11</Kbd>, 'Visual Basic Editor'],
              [<Kbd key="15">Insert key</Kbd>, 'Insert ↔ Overtype mode'],
              [<Kbd key="16">Alt</Kbd>, 'KeyTips दिखाना'],
            ]}
          />
        </section>
      )}

      {/* 8. Selection & Navigation */}
      {show('c8') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c8" num={8} title="Selection & Navigation" />
          <Table
            headers={['Action', 'Result']}
            rows={[
              ['Double click on word', 'Word select'],
              ['Triple click in paragraph', 'पूरा paragraph select'],
              ['Ctrl + click in sentence', 'Sentence select'],
              ['Left margin single click / double click', 'Line select / Paragraph select'],
              ['Shift + Arrow', '1 character (या line) select'],
              ['Ctrl + Shift + Right Arrow', 'एक word आगे तक select'],
              ['Ctrl + Shift + Home / End', 'Document के start / end तक select'],
              ['Home / End', 'Line की शुरुआत / अंत'],
              ['Ctrl + Home / End', 'Document की शुरुआत / अंत'],
              ['Delete / Ctrl + Delete', 'दाईं ओर का character / word हटाए'],
              ['Backspace / Ctrl + Backspace', 'बाईं ओर का character / word हटाए'],
              ['Tab / Esc / Enter', 'अगला tab stop / Dialog cancel / नया paragraph'],
              ['Drag and Drop', 'Text move (Ctrl दबाकर = copy)'],
            ]}
          />
          <p className="text-xs"><b>Cut</b> original हटाता है; <b>Copy</b> original रखता है। <b>Navigation Pane</b> (View): headings, pages, search results side pane में।</p>
        </section>
      )}

      {/* 9-13 */}
      {(show('c9') || show('c10') || show('c11') || show('c12') || show('c13')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {show('c9') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c9" num={9} title="Font / Character Formatting" />
              <ul className="list-disc pl-4 space-y-1">
                <li>Default font: <b>Calibri</b> (365 में Aptos), Size: <b>11 pt</b>, Max: <b>1638 pt</b>।</li>
                <li><b>Change Case</b>, <b>Clear All Formatting</b> (eraser), <b>Text Highlight Color</b>, <b>Font Color</b>, <b>Shrink Font</b>।</li>
                <li><b>Format Painter</b>: Single click = एक बार; <b>Double click = बार-बार</b> (Esc से बंद)।</li>
                <li>Font dialog में <b>Set As Default</b> = सभी नए docs (Normal.dotm) के लिए default।</li>
                <li><b>WordArt</b>, <b>Drop Cap</b>, Superscript (x²), Subscript (H₂O)।</li>
              </ul>
            </section>
          )}
          {show('c10') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c10" num={10} title="Paragraph Formatting" />
              <ul className="list-disc pl-4 space-y-1">
                <li>4 Alignments: <b>Left, Center, Right, Justify</b> (Bottom/Top नहीं)। Default line spacing: <b>1.15</b>।</li>
                <li>Indents: Left, Right, <b>First line</b>, <b>Hanging</b>।</li>
                <li>Tab stops: Left, Center, Right, <b>Decimal</b>, Bar (Vertical नहीं)। Default: <b>0.5 inch</b>। Tab leaders = dots/lines।</li>
                <li>Bullets, Numbering, Multilevel List, Sort (A→Z), Borders &amp; Shading (Home); Page Borders (Design)।</li>
                <li><b>Widow</b> = last line अगले page के top पर अकेली; <b>Orphan</b> = first line bottom पर अकेली।</li>
              </ul>
            </section>
          )}
          {show('c11') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c11" num={11} title="Styles, Themes, Templates" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Styles</b> (Home): predefined formatting; एक साथ update; <b>Heading styles</b> से automatic TOC।</li>
                <li><b>Themes / Colors / Fonts / Effects</b>: <b>Design</b> tab।</li>
                <li><b>Template</b>: पहले से design किया pattern; <b>Quick Parts / AutoText</b>: बार-बार आने वाले text blocks।</li>
                <li><b>Table Styles</b>: tables पर predefined formatting।</li>
              </ul>
            </section>
          )}
          {show('c12') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c12" num={12} title="Clipboard, Paste, Find & Replace" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Office Clipboard</b> = अधिकतम <b>24 items</b>।</li>
                <li>Paste options: Keep Source Formatting, Merge Formatting, <b>Keep Text Only</b>, Picture।</li>
                <li><b>Find</b>, <b>Replace</b>, <b>Replace All</b> (सारे matches एक साथ बदलता है)।</li>
              </ul>
            </section>
          )}
          {show('c13') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8] md:col-span-2">
              <Heading id="c13" num={13} title="Proofing (Spell, Grammar, AutoCorrect)" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Red wavy underline</b> = संभावित spelling error। (Green/blue = grammar/style)।</li>
                <li>Options: Ignore Once, <b>Ignore All</b>, <b>Add to Dictionary</b>, Change All।</li>
                <li><b>AutoCorrect</b>: common spelling ठीक करना व (c) → ©। <b>Smart Quotes</b>: straight → curly quotes।</li>
                <li><b>Thesaurus</b> (<Kbd>Shift+F7</Kbd>), <b>Word Count</b> (<Kbd>Ctrl+Shift+G</Kbd>), Translate, Set Proofing Language।</li>
              </ul>
            </section>
          )}
        </div>
      )}

      {/* 14-15 */}
      {show('c14') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
          <Heading id="c14" num={14} title="Tables" />
          <ul className="list-disc pl-5 space-y-1">
            <li><b>Cell</b> = row और column का intersection। Tab = अगली cell; Shift+Tab = पिछली cell; <b>last cell में Tab = नई row</b>।</li>
            <li><b>Table Move Handle (⊞)</b> top-left corner पर। <b>Merge / Split Cells</b>; <Kbd>Ctrl+Shift+Enter</Kbd> = table split।</li>
            <li><b>AutoFit</b>, <b>Cell Size group</b> (Layout), <b>Shading</b> (Table Design), <b>Repeat Header Rows</b>।</li>
            <li>Formula: <code className="text-amber-300">=SUM(ABOVE)</code> (Layout → Formula)। <b>Convert Text to Table</b>, <b>Text Direction</b>।</li>
          </ul>
        </section>
      )}

      {show('c15') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c15" num={15} title="Insert Tab Features" />
          <Table
            headers={['Feature', 'Use']}
            rows={[
              ['Picture / Clip Art', 'Computer से चित्र; Crop, Remove Background; तैयार चित्रों का संग्रह'],
              ['Shapes / SmartArt / Chart', 'आकृतियाँ / Hierarchy-process diagrams / Bar-pie-line graphs'],
              ['Screenshot / Text Box / WordArt', 'खुली window capture / स्वतंत्र movable text / Decorative text'],
              ['Equation / Symbol / Cover Page', 'Math expressions / © ± Ω / तैयार first page'],
              ['Links / Header & Footer', 'Hyperlink (mailto:), Bookmark, Cross-reference / Header, Footer, Page Number'],
              ['Watermark', 'Text के पीछे faded text/image (Design tab में)'],
            ]}
          />
          <p className="text-xs"><b>Text Wrapping:</b> Tight = image outline पर; Inline with text, Top and Bottom, Behind text आदि।</p>
        </section>
      )}

      {/* 16-20 */}
      {(show('c16') || show('c17') || show('c18') || show('c19') || show('c20')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {show('c16') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c16" num={16} title="Page Setup & Layout" />
              <ul className="list-disc pl-4 space-y-1">
                <li>Orientation: <b>Portrait</b> (default) / Landscape। Normal Margin: <b>1 inch</b>; Gutter = binding; Mirror Margins = facing pages।</li>
                <li><b>A4 = 8.27 × 11.69 in (210 × 297 mm)</b>; Legal = 8.5 × 14 in; Letter = 8.5 × 11 in।</li>
                <li>Breaks: Page, Column, Text Wrapping; Section: Next Page, Continuous, Even, Odd (Reverse Page नहीं)।</li>
                <li>Soft vs Hard (<Kbd>Ctrl+Enter</Kbd>) page break; Hyphenation, Line Numbers; 1 inch = <b>72 points</b>।</li>
              </ul>
            </section>
          )}
          {show('c17') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c17" num={17} title="Header, Footer, Page Number" />
              <ul className="list-disc pl-4 space-y-1">
                <li>Header = ऊपर, Footer = नीचे (double-click से जल्दी खुलता है)।</li>
                <li><b>Different First Page</b>, <b>Different Odd &amp; Even Pages</b>, <b>Link to Previous</b>।</li>
                <li><b>Format Page Numbers</b> (1,2,3 / i,ii,iii / A,B,C)। Footnote = उसी page के नीचे; Endnote = अंत में।</li>
              </ul>
            </section>
          )}
          {show('c18') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c18" num={18} title="References Tab" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Table of Contents</b> (Heading styles, <Kbd>F9</Kbd> update)।</li>
                <li><b>Footnote / Endnote</b> (<Kbd>Ctrl+Alt+F</Kbd> / <Kbd>Ctrl+Alt+D</Kbd>)।</li>
                <li><b>Citations &amp; Bibliography</b> (APA, MLA), <b>Caption</b>, <b>Mark Entry</b>, <b>Insert Index</b>, <b>Cross-reference</b>।</li>
              </ul>
            </section>
          )}
          {show('c19') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c19" num={19} title="Review & Track Changes" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Track Changes</b> (<Kbd>Ctrl+Shift+E</Kbd>): All / Simple / No Markup / Original; Accept/Reject।</li>
                <li><b>Compare</b> (दो versions), <b>Combine</b> (कई revisions एक में)।</li>
                <li><b>Delete All Comments in Document</b>; <b>Restrict Editing / Protect Document</b>।</li>
              </ul>
            </section>
          )}
          {show('c20') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8] md:col-span-2">
              <Heading id="c20" num={20} title="Views & Zoom" />
              <Table
                headers={['View', 'Use']}
                rows={[
                  ['Print Layout', 'Print होने पर जैसा दिखेगा; Default view'],
                  ['Read Mode', 'आरामदायक पढ़ाई, editing tools छिपे'],
                  ['Web Layout', 'Web page / browser जैसा'],
                  ['Outline', 'Heading levels से structure organise'],
                  ['Draft', 'Fast typing; header/footer नहीं दिखते'],
                ]}
              />
              <p className="text-xs">Zoom: <b>10% to 500%</b>। Window: <b>Split</b>, <b>Arrange All</b>, <b>View Side by Side</b> + Synchronous Scrolling, <b>Switch Windows</b>।</p>
            </section>
          )}
        </div>
      )}

      {/* 21-25 */}
      {(show('c21') || show('c22') || show('c23') || show('c24') || show('c25')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {show('c21') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c21" num={21} title="Mail Merge" />
              <ul className="list-disc pl-4 space-y-1">
                <li>Tab: <b>Mailings</b>। Form letters, labels, envelopes, e-mail, directory (Spreadsheet नहीं)।</li>
                <li>दो भाग: <b>Main document</b> + <b>Data source</b> (Excel, Access, Outlook)।</li>
                <li>Merge fields: <code>«FieldName»</code> → <b>Preview Results</b> → <b>Finish &amp; Merge</b>।</li>
              </ul>
            </section>
          )}
          {show('c22') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c22" num={22} title="Printing" />
              <ul className="list-disc pl-4 space-y-1">
                <li>Print: <Kbd>Ctrl+P</Kbd>। Pages: <code className="text-amber-300">1-3, 5</code> (hyphen = range, comma = अलग pages)।</li>
                <li><b>Collate</b>: हर copy क्रम से (1,2,3; 1,2,3)।</li>
                <li><b>Pages Per Sheet</b>, <b>Print on Both Sides (Duplex)</b>।</li>
              </ul>
            </section>
          )}
          {show('c23') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c23" num={23} title="Security & Protection" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>File → Info → Protect Document → Encrypt with Password</b>।</li>
                <li><b>Password to open</b> vs <b>Password to modify</b> (read-only)।</li>
                <li><b>Mark as Final</b>, <b>Restrict Editing</b>, <b>Document Inspector</b> (hidden data/metadata हटाना), <b>Content Controls</b>।</li>
              </ul>
            </section>
          )}
          {show('c24') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8]">
              <Heading id="c24" num={24} title="Macros & Developer" />
              <ul className="list-disc pl-4 space-y-1">
                <li><b>Macro</b> = repetitive tasks automate करना; <b>Macro Recorder</b>।</li>
                <li>Macros dialog: <Kbd>Alt+F8</Kbd>; VBA editor: <Kbd>Alt+F11</Kbd>; भाषा: <b>VBA</b>।</li>
                <li>Developer tab: controls, macros, add-ins; Macro file: <b>.docm</b>।</li>
              </ul>
            </section>
          )}
          {show('c25') && (
            <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm leading-relaxed text-[#D4D4D8] md:col-span-2">
              <Heading id="c25" num={25} title="Hindi Typing" />
              <p><b>Unicode fonts</b> (Windows default): <b>Mangal</b>। Legacy: Kruti Dev, DevLys, Chanakya। BIS standard keyboard layout: <b>InScript</b>। Unicode हर device पर readable, searchable और copy-paste friendly है।</p>
            </section>
          )}
        </div>
      )}

      {/* 26. Important Numbers & Defaults */}
      {show('c26') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]">
          <Heading id="c26" num={26} title="Important Numbers & Defaults (Quick Revision)" />
          <Table
            headers={['Item', 'Value']}
            rows={[
              ['Default file extension / template', '.docx / Normal.dotm'],
              ['Default font / size', 'Calibri / 11 pt (365 में Aptos)'],
              ['Default orientation / margin', 'Portrait / 1 inch (चारों ओर)'],
              ['Default line spacing / tab stop', '1.15 / 0.5 inch'],
              ['Default view / style', 'Print Layout / Normal'],
              ['AutoRecover / Undo levels', '10 minutes / ~100'],
              ['Zoom range / Max font size', '10% - 500% / 1638 pt'],
              ['Office Clipboard / 1 inch', '24 items / 72 points'],
              ['First released / Ribbon introduced', '1983 / Word 2007 (.docx)'],
              ['Horizontal alignments', '4 (Left, Center, Right, Justify)'],
            ]}
          />
        </section>
      )}

      {/* 27. Full Forms & Terms */}
      {show('c27') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="c27" num={27} title="Full Forms & Terms" />
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><b>RTF</b> – Rich Text Format | <b>VBA</b> – Visual Basic for Applications</li>
            <li><b>WYSIWYG</b> – What You See Is What You Get | <b>DOCX</b> – Office Open XML based document</li>
            <li><b>Mail Merge</b> – Main document + Data source से personalized letters/labels/envelopes</li>
            <li><b>Caps Lock</b> – capital letters | <b>Overtype</b> – नया text पुराने को replace (Insert key)</li>
          </ul>
          <div className="border-l-4 border-emerald-500 bg-emerald-950/25 rounded-r-xl px-4 py-2 text-xs text-emerald-200">
            <b>Tip:</b> Shortcuts को Ctrl + पहले अक्षर से याद रखें – B=Bold, I=Italic, U=Underline, E=Center, L=Left, R=Right, J=Justify, N=New, O=Open, S=Save, P=Print, F=Find, H=Replace, K=Link, M=Indent, T=Hanging.
          </div>
        </section>
      )}
    </div>
  )
}

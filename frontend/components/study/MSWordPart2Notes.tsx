'use client'

import React, { useState } from 'react'
import { Icons } from '@/components/admin/Icons'

const PART2_SECTIONS = [
  { id: 'p2-1', num: 1, title: 'Microsoft & MS Office परिचय', keywords: 'bill gates paul allen 1975 washington wps office excel powerpoint access' },
  { id: 'p2-2', num: 2, title: 'MS Word परिचय, Extensions व Open करना', keywords: 'winword docx doc dot dotx docm run command start button' },
  { id: 'p2-3', num: 3, title: 'Word Window के सभी Elements', keywords: 'title bar restore move size minimize maximize close menu bar ribbon ruler scroll status bar zoom 500%' },
  { id: 'p2-4', num: 4, title: 'File Tab के सभी 12 Commands', keywords: 'save as open close info recent new print save send help options exit' },
  { id: 'p2-5', num: 5, title: 'Home Tab (Clipboard, Font, Paragraph, Styles, Editing)', keywords: 'cut copy paste format painter font size 1638 change case subscript superscript alignment indent sort find goto replace' },
  { id: 'p2-6', num: 6, title: 'Insert Tab (Pages, Tables, Illustrations, Links, Header/Footer, Text)', keywords: 'cover page blank break 63 columns 32767 rows smartart chart screenshot hyperlink bookmark cross reference drop cap 3 10' },
  { id: 'p2-7', num: 7, title: 'Page Layout Tab (Themes, Page Setup, Background)', keywords: 'margins gutter portrait landscape letter columns 13 hyphenation watermark page color borders' },
  { id: 'p2-8', num: 8, title: 'References & Mailings Tab', keywords: 'toc footnote endnote captions index envelopes labels mail merge master source document' },
  { id: 'p2-9', num: 9, title: 'Review Tab (Proofing, Track Changes, Compare, Protect)', keywords: 'spelling grammar red green blue research thesaurus word count translate comment track changes compare protect' },
  { id: 'p2-10', num: 10, title: 'MS Word के सभी 82 Shortcut Keys', keywords: 'shortcut keys ctrl f1 f2 f3 f4 f5 f6 f7 f8 f10 f11 f12 alt shift' },
]

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd className="inline-block px-1.5 py-0.5 text-xs font-mono bg-[#1E293B] text-blue-200 border border-[#334155] border-b-2 rounded-md whitespace-nowrap">
    {children}
  </kbd>
)

const SHORTCUTS_82: [string, string][] = [
  ['Ctrl + A', 'Select All (पूरे डॉक्युमेंट को एक साथ सिलेक्ट करने के लिए)'],
  ['Ctrl + B', 'Bold (टेक्स्ट को बोल्ड करने के लिए)'],
  ['Ctrl + C', 'Copy (टेक्स्ट की प्रतिलिपि बनाने के लिए)'],
  ['Ctrl + Shift + C', 'Format Painter (टेक्स्ट की फॉर्मेटिंग कॉपी करने के लिए)'],
  ['Ctrl + D', 'Open Font Dialogue Box (फॉन्ट डायलॉग बॉक्स ओपन करने के लिए)'],
  ['Ctrl + E', 'Centre Align (टेक्स्ट को पेज के मध्य में करने के लिए)'],
  ['Ctrl + F', 'Find (डॉक्युमेंट में कोई भी टेक्स्ट या नंबर खोजने के लिए)'],
  ['Ctrl + G', 'Go To (डॉक्युमेंट में सीधे किसी पेज या लाइन पर जाने के लिए)'],
  ['Ctrl + H', 'Replace (किसी टेक्स्ट को हटाकर उसके स्थान पर दूसरा टेक्स्ट लिखने के लिए)'],
  ['Ctrl + I', 'Italic (टेक्स्ट को तिरछा करने के लिए)'],
  ['Ctrl + J', 'Justify (लेफ्ट व राइट अलाइन को बराबर करने के लिए)'],
  ['Ctrl + K', 'Hyperlink (हाइपरलिंक बनाने के लिए)'],
  ['Ctrl + L', 'Left Align (टेक्स्ट को बाईं ओर अलाइन करने के लिए)'],
  ['Ctrl + M', 'Increase Indent (टेक्स्ट के इंडेंट को बढ़ाने के लिए)'],
  ['Ctrl + Shift + M', 'Decrease Indent (टेक्स्ट के इंडेंट को घटाने के लिए)'],
  ['Ctrl + N', 'New (नया डॉक्युमेंट बनाने के लिए)'],
  ['Ctrl + O', 'Open (पहले से सेव फाइल को खोलने के लिए)'],
  ['Ctrl + P', 'Print (डॉक्युमेंट को प्रिंट करने के लिए)'],
  ['Ctrl + Q', 'इंडेंट / पैराग्राफ फॉर्मेटिंग को समाप्त करने के लिए (To end the indent)'],
  ['Ctrl + R', 'Right Align (टेक्स्ट को दाईं ओर अलाइन करने के लिए)'],
  ['Ctrl + S', 'Save (डॉक्युमेंट को सेव करने के लिए)'],
  ['Ctrl + T', 'Increase Hanging Indent (हैंगिंग इंडेंट बढ़ाने के लिए)'],
  ['Ctrl + U', 'Underline (टेक्स्ट के नीचे रेखा खींचने के लिए)'],
  ['Ctrl + V', 'Paste (कट या कॉपी किए गए डाटा को अन्य स्थान पर रखने के लिए)'],
  ['Ctrl + Shift + V', 'Paste Formatting (कॉपी की गई फॉर्मेटिंग अन्य टेक्स्ट पर अप्लाई करना)'],
  ['Ctrl + Alt + V', 'Paste Special (पेस्ट स्पेशल)'],
  ['Ctrl + W', 'Close Window (वर्तमान वर्ड डॉक्युमेंट विंडो को बंद करने के लिए)'],
  ['Ctrl + X', 'Cut (टेक्स्ट, इमेज व आकृति को हटाकर क्लिपबोर्ड पर ले जाने के लिए)'],
  ['Ctrl + Y', 'Redo (रीडू करने के लिए)'],
  ['Ctrl + Z', 'Undo (अनडू करने के लिए)'],
  ['Ctrl + Shift + > / Ctrl + >', 'Increase Font Size (फॉन्ट साइज को बढ़ाने के लिए)'],
  ['Ctrl + Shift + < / Ctrl + <', 'Decrease Font Size (फॉन्ट साइज को घटाने के लिए)'],
  ['Ctrl + ]', 'फॉन्ट साइज को 1-1 पॉइंट बढ़ाने के लिए (Increase by 1 point)'],
  ['Ctrl + [', 'फॉन्ट साइज को 1-1 पॉइंट घटाने के लिए (Decrease by 1 point)'],
  ['F1', 'Help (वर्ड विंडो में सहायता के लिए)'],
  ['Ctrl + F1', 'Show/Hide Ribbon Bar (रिबन बार को दिखाने/छिपाने के लिए)'],
  ['F2', 'टेक्स्ट व ग्राफिक्स को मूव करने के लिए (Move text and graphics)'],
  ['Ctrl + F2', 'Print Preview (प्रिंट प्रिव्यू देखने के लिए)'],
  ['Shift + F3', 'Change Case (UPPER / lower / Capitalize Each Word बदलने के लिए)'],
  ['F4', 'Repeat Last Action / Redo (अंतिम कार्य को दोहराने के लिए)'],
  ['Alt + F4', 'Exit Word (वर्ड विंडो से बाहर आने के लिए)'],
  ['F5', 'Go To (सीधे पेज/लाइन पर जाना)'],
  ['Alt + F5', 'Restore Window Size (विंडो साइज रिस्टोर करना)'],
  ['Ctrl + Shift + F5', 'Bookmark को एडिट / डालने के लिए (Edit Bookmark)'],
  ['F6', 'Go to the Next Pane or Frame (अगले पेन व फ्रेम में जाने के लिए)'],
  ['Ctrl + F6', 'Switch Window (वर्ड की किसी अन्य खुली विंडो में स्विच करना)'],
  ['F7', 'Spelling & Grammar (स्पेलिंग व व्याकरण जांचने के लिए)'],
  ['Alt + F7', 'Find Next Misspelling & Grammatical Error'],
  ['Shift + F7', 'Thesaurus (पर्यायवाची शब्द देखने के लिए)'],
  ['F8', 'Extend Selection (1x Extend, 2x Word, 3x Sentence/Line, 4x Paragraph)'],
  ['Alt + F8', 'Run Macro (मैक्रो चलाने के लिए)'],
  ['Shift + F8', 'Selection एरिया को कम करने के लिए (Shrink Selection)'],
  ['F10', 'Show Tab KeyTips (की-टिप्स दिखाना)'],
  ['Ctrl + F10', 'Maximize/Restore Word Window'],
  ['Shift + F10', 'Shortcut Menu List (माउस के राइट क्लिक जैसा कार्य)'],
  ['F11', 'Go to the Next Field (अगले फील्ड में जाने के लिए)'],
  ['F12', 'Save As (डॉक्युमेंट का नाम, लोकेशन व फॉर्मेट बदलकर सेव करना)'],
  ['Ctrl + F12', 'Open (पहले से सेव फाइल को खोलने के लिए)'],
  ['Ctrl + Shift + F12', 'Print (डॉक्युमेंट को प्रिंट करने के लिए)'],
  ['Ctrl + Spacebar', 'Clear Formatting (टेक्स्ट पर की गई फॉर्मेटिंग हटाने के लिए)'],
  ['Ctrl + 1', 'Single Line Space (पैराग्राफ में 1 लाइन का स्पेस देने के लिए)'],
  ['Ctrl + 2', 'Double Line Space (पैराग्राफ में 2 लाइन का स्पेस देने के लिए)'],
  ['Ctrl + 5', '1.5 Line Space (पैराग्राफ में 1.5 लाइन का स्पेस देने के लिए)'],
  ['Alt + Ctrl + D', 'Endnote (एण्डनोट देने के लिए)'],
  ['Alt + Ctrl + F', 'Footnote (फुटनोट देने के लिए)'],
  ['Enter', 'Change Paragraph (नया पैराग्राफ शुरू करने के लिए)'],
  ['Shift + Enter', 'Change Line (उसी पैराग्राफ में नई लाइन में जाने के लिए)'],
  ['Ctrl + Enter', 'Page Break (डॉक्युमेंट में नया पेज ब्रेक देने के लिए)'],
  ['Ctrl + Shift + K', 'Small Caps (चयनित टेक्स्ट को स्मॉल कैप्स में बदलने के लिए)'],
  ['Ctrl + Shift + A', 'All Caps (चयनित टेक्स्ट को कैपिटल लेटर में बदलने के लिए)'],
  ['Alt + =', 'Equation (गणितीय समीकरण लिखने के लिए)'],
  ['Alt + Shift + D', 'Current Date (वर्तमान दिनांक इंसर्ट करने के लिए)'],
  ['Alt + Shift + T', 'Current Time (वर्तमान समय इंसर्ट करने के लिए)'],
  ['Ctrl + Alt + S', 'Split Window (डॉक्युमेंट विंडो को दो भागों में बांटने के लिए)'],
  ['Window + D', 'Minimize Window (सभी विंडो को मिनिमाइज़ करना)'],
  ['Ctrl + Shift + D', 'Double Underline (चयनित टेक्स्ट पर डबल अंडरलाइन करना)'],
  ['Alt + Ctrl + C', 'Insert Copyright Symbol © (कॉपीराइट सिम्बल इंसर्ट करना)'],
  ['Alt + Ctrl + T', 'Insert Trademark Symbol ™ (ट्रेडमार्क सिम्बल इंसर्ट करना)'],
  ['Alt + Ctrl + R', 'Insert Registered Symbol ® (रजिस्टर्ड सिम्बल इंसर्ट करना)'],
  ['Ctrl + Shift + Enter', 'Column Break / Split Table (कॉलम ब्रेक / टेबल विभाजित करना)'],
  ['Ctrl + Shift + S', 'Apply Styles (चयनित टेक्स्ट पर स्टाइल अप्लाई करने के लिए)'],
  ['Alt + Click', 'Research Pane (रिसर्च पेन खोलने के लिए)'],
]

export default function MSWordPart2Notes() {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()

  const show = (id: string) => {
    if (!q) return true
    const sec = PART2_SECTIONS.find((s) => s.id === id)
    if (!sec) return true
    return sec.title.toLowerCase().includes(q) || sec.keywords.toLowerCase().includes(q)
  }

  const Heading = ({ id, num, title }: { id: string; num: number; title: string }) => (
    <h3 id={id} className="text-base sm:text-lg font-bold text-white flex items-center gap-2 pb-2.5 mb-3 border-b border-[#262626]">
      <span className="px-2.5 py-0.5 rounded-lg bg-purple-600 text-white text-xs font-mono">{num}</span>
      <span>{title}</span>
    </h3>
  )

  return (
    <div className="space-y-4">
      {/* Header & Search */}
      <div className="bg-[#121212] rounded-2xl border border-[#262626] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              MS Word – Complete Bilingual Notes (Part 2: हिंदी + English)
            </h2>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              Microsoft Office, Window Elements, File/Home/Insert/Page Layout/References/Mailings/Review और सभी 82 Shortcuts।
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-purple-950/60 text-purple-300 border border-purple-800/40">
            10 Sections · 82 Shortcuts
          </span>
        </div>

        <div className="relative">
          <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔎 Part 2 में खोजें… (जैसे: WPS, Ruler, 32767, Drop Cap, Gutter, 82 Shortcuts)"
            className="w-full bg-[#1A1A1A] border border-[#2B2B2B] rounded-xl pl-9 pr-3 py-2 text-sm text-[#FAFAFA] placeholder-[#71717A] focus:outline-hidden focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PART2_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="px-2.5 py-1 rounded-lg text-xs bg-[#181818] text-[#A1A1AA] border border-[#262626] hover:text-white hover:border-[#3A3A3A]"
            >
              {s.num}. {s.title.split('(')[0].trim()}
            </a>
          ))}
        </div>
      </div>

      {/* 1. Microsoft & MS Office */}
      {show('p2-1') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-1" num={1} title="Microsoft & MS Office परिचय" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Microsoft</b> एक सॉफ्टवेयर बनाने वाली कंपनी है, जिसकी स्थापना <b>4 अप्रैल 1975</b> को <b>Bill Gates</b> व <b>Paul Allen</b> ने की। मुख्यालय: <b>Washington (USA)</b>।</li>
            <li><b>Microsoft Office</b> एक <b>Application Software (Office Suite)</b> है। पहला वर्ज़न <b>MAC OS</b> के लिए <b>1989</b> में तथा <b>Windows</b> के लिए <b>1990</b> में बनाया गया।</li>
            <li><b>मुख्य वर्ज़न:</b> MS Office 4.0, 4.3, 1995, 1997, 2000, 2003, 2007, 2010, 2013, 2016, 2019 (24 सितंबर 2018 को लॉन्च), 2021/365।</li>
            <li><b>WPS Office (Android/iPhone):</b> पूरा नाम <b>Writer, Presentation, Spreadsheet</b> है।</li>
            <li><b>MS Office के 4 मुख्य प्रोग्राम:</b> (1) Microsoft Word, (2) Microsoft Excel, (3) Microsoft PowerPoint, (4) Microsoft Access। (अन्य: OneNote, Outlook, InfoPath, SharePoint Workspace)।</li>
          </ul>
        </section>
      )}

      {/* 2. MS Word & Extensions */}
      {show('p2-2') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-2" num={2} title="MS Word परिचय, Extensions व Open करना" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li>MS Word में बनने वाली फाइल को <b>Document File</b> कहा जाता है। <b>Extension</b> फाइल के प्रकार/फॉर्मेट के बारे में बताता है।</li>
            <li><b>Document Extension:</b> Word 1997–2003 के लिए <code className="text-amber-300">.doc</code> तथा Word 2007 से 2019+ के लिए <code className="text-amber-300">.docx</code>।</li>
            <li><b>Template File:</b> 2000–2003 में <code className="text-amber-300">.dot</code> तथा 2007–2019+ में <code className="text-amber-300">.dotx</code>। <b>Macro File:</b> <code className="text-amber-300">.docm</code>।</li>
            <li><b>अन्य Word Processors:</b> Word Star, MS Word, Word Perfect, Soft Word, Akshar आदि।</li>
            <li><b>Word Open करने के तरीके:</b> (1) Run Command (<Kbd>Win+R</Kbd>) में <code className="text-amber-300">winword</code> या <code className="text-amber-300">winword.exe</code> लिखकर Enter; (2) Start → All Programs → Microsoft Office → Microsoft Office Word।</li>
          </ul>
        </section>
      )}

      {/* 3. Window Elements */}
      {show('p2-3') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-3">
          <Heading id="p2-3" num={3} title="Word Window के सभी Elements" />
          <div className="rounded-xl bg-white p-3 border border-[#2A2A2A] overflow-hidden">
            <img
              src="/images/ms-word-ribbon-diagram.png"
              alt="MS Word Ribbon UI Anatomy Diagram"
              className="w-full h-auto rounded-lg"
            />
            <div className="text-center text-xs text-slate-600 font-medium mt-2">
              Fig.: MS Word Ribbon Elements (Application Menu, Ribbon Tab, Group, Dialog Launcher, Split Button, Gallery)
            </div>
          </div>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Title Bar:</b> सबसे ऊपर, मध्य में फाइल का नाम दिखता है। बाईं ओर Control Button में 6 विकल्प: <b>Restore, Move, Size, Minimize, Maximize, Close (<Kbd>Alt+F4</Kbd>)</b>। दाईं ओर 3 बटन: Minimize, Maximize, Close।</li>
            <li><b>Menu / Tab Bar:</b> Title bar के नीचे (File, Home, Insert, Page Layout, References, Mailings, Review, View)।</li>
            <li><b>Ribbon (<Kbd>Ctrl+F1</Kbd>):</b> Menu Bar के नीचे का भाग।</li>
            <li><b>Ruler Bar (2 स्थान):</b> (1) <b>Horizontal Ruler</b> (Ribbon के नीचे, Text Area के ऊपर) व (2) <b>Vertical Ruler</b> (Text Area के बाईं ओर) — Page Margin सेट करने के लिए।</li>
            <li><b>Scroll Bar (2):</b> Horizontal (Left-Right) व Vertical (Up-Down)। दोनों के मध्य की जगह को <b>Scroll Box</b> कहते हैं।</li>
            <li><b>Status Bar:</b> सबसे नीचे — Page No., Section No., Line No., Word Count, View Buttons, व Zoom (+ / -)। <b>Zoom:</b> Minimum <b>10%</b>, Maximum <b>500%</b>।</li>
            <li><b>Contextual Tabs:</b> Table बनाने पर <b>Design &amp; Layout</b> तथा Picture/Shape बनाने पर <b>Format</b> टैब खुलता है।</li>
          </ul>
        </section>
      )}

      {/* 4. File Tab */}
      {show('p2-4') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-4" num={4} title="File Tab के सभी 12 Commands" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div>1. <b>Save (<Kbd>Ctrl+S</Kbd>):</b> फाइल सुरक्षित करना (By default <b>My Documents</b> में सेव)।</div>
            <div>2. <b>Save As (<Kbd>F12</Kbd>):</b> नाम, स्थान (Location) व File Type बदलना।</div>
            <div>3. <b>Open (<Kbd>Ctrl+O</Kbd> / <Kbd>Ctrl+F12</Kbd>):</b> सेव फाइल खोलना।</div>
            <div>4. <b>Close (<Kbd>Ctrl+W</Kbd>):</b> वर्तमान Document File बंद करना।</div>
            <div>5. <b>Info:</b> वर्तमान फाइल की जानकारी देखना।</div>
            <div>6. <b>Recent:</b> हाल ही में खोली गई फाइलों की सूची।</div>
            <div>7. <b>New (<Kbd>Ctrl+N</Kbd>):</b> नई Document File बनाना।</div>
            <div>8. <b>Print (<Kbd>Ctrl+P</Kbd>):</b> Copies चुनकर प्रिंट करना।</div>
            <div>9. <b>Save &amp; Send:</b> सेव करके E-mail भेजना।</div>
            <div>10. <b>Help (<Kbd>F1</Kbd>):</b> MS Word Help Center खोलना।</div>
            <div>11. <b>Options:</b> Word की Default Settings बदलना।</div>
            <div>12. <b>Exit (<Kbd>Alt+F4</Kbd>):</b> पूरा Word Window बंद करना।</div>
          </div>
        </section>
      )}

      {/* 5. Home Tab */}
      {show('p2-5') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-5" num={5} title="Home Tab (Clipboard, Font, Paragraph, Styles, Editing)" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Clipboard Group:</b> Cut (<Kbd>Ctrl+X</Kbd>), Copy (<Kbd>Ctrl+C</Kbd>), Paste (<Kbd>Ctrl+V</Kbd>), Format Painter (<Kbd>Ctrl+Shift+C</Kbd> / <Kbd>V</Kbd>, क्लिक करने पर माउस Paint-brush बन जाता है)।</li>
            <li><b>Font Group:</b> Default Font = <b>Calibri</b>, Default Size = <b>11 pt</b> (न्यूनतम 1, अधिकतम <b>1638 pt</b>; Drop-down list में <b>8 से 72</b>)। Default Style = <b>Regular</b> (4 Styles: Bold, Italic, Regular, Bold Italic)।</li>
            <li><b>Strikethrough:</b> टेक्स्ट के मध्य रेखा खींचकर काटना। <b>Subscript (<Kbd>Ctrl+=</Kbd>):</b> H₂, NO₃। <b>Superscript (<Kbd>Ctrl+Shift++</Kbd>):</b> A²+B²।</li>
            <li><b>Change Case (5 प्रकार, <Kbd>Shift+F3</Kbd>):</b> Sentence case, lowercase, UPPERCASE, Capitalize Each Word, tOGGLE cASE।</li>
            <li><b>Paragraph Group:</b> Bullets, Numbering, Multilevel List, 4 Alignments (Default = <b>Left</b>; एक से अधिक बार क्लिक करने पर वापस Left हो जाता है), Indent (<Kbd>Ctrl+M</Kbd> / <Kbd>Ctrl+Shift+M</Kbd>), Sort (Ascending/Descending), Line Spacing (Default = <b>1.15</b>), Shading, Border।</li>
            <li><b>Editing Group:</b> Find (<Kbd>Ctrl+F</Kbd>), Go To (<Kbd>Ctrl+G</Kbd> / <Kbd>F5</Kbd>), Replace (<Kbd>Ctrl+H</Kbd>), Select All (<Kbd>Ctrl+A</Kbd>), Select Object, Select Text with Similar Formatting।</li>
          </ul>
        </section>
      )}

      {/* 6. Insert Tab */}
      {show('p2-6') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-6" num={6} title="Insert Tab (Pages, Tables, Illustrations, Links, Header/Footer, Text)" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Pages:</b> Cover Page, Blank Page, Page Break (<Kbd>Ctrl+Enter</Kbd>)।</li>
            <li><b>Tables:</b> अधिकतम <b>63 Columns</b> व <b>32,767 Rows</b>। Predefined Table = <b>8×10</b>। Draw Table में माउस Pencil बन जाता है। Convert Text to Table, Excel Spreadsheet, Quick Tables।</li>
            <li><b>Illustrations:</b> Picture, Clip Art, Shapes, SmartArt (Venn diagram, Org chart), Chart (Line, Pie, Column), Screenshot (Print Screen)।</li>
            <li><b>Links:</b> Hyperlink (<Kbd>Ctrl+K</Kbd>, नीले रंग में दिखता है), Bookmark (केवल Alphabet या Underscore, Space नहीं), Cross Reference।</li>
            <li><b>Header &amp; Footer:</b> Default Margin = <b>0.5 inch</b>। Page Number।</li>
            <li><b>Text &amp; Symbols:</b> Text Box, WordArt, <b>Drop Cap</b> (Default <b>3 lines</b>, अधिकतम <b>10 lines</b>), Signature Line, Date &amp; Time, Object, Equations (<Kbd>Alt+=</Kbd>), Symbol।</li>
          </ul>
        </section>
      )}

      {/* 7. Page Layout Tab */}
      {show('p2-7') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-7" num={7} title="Page Layout Tab (Themes, Page Setup, Background)" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Margins:</b> Top, Bottom, Left, Right (Classic default: Top/Bottom 1", Left/Right 1.25"; Modern Normal: 1" चारों ओर)। <b>Gutter Margin</b> = Binding Margin।</li>
            <li><b>Orientation:</b> Portrait (Default) व Landscape। <b>Default Size:</b> Letter (8.5 × 11 inch)।</li>
            <li><b>Columns:</b> टेक्स्ट को अधिकतम <b>13 Columns</b> में व्यवस्थित किया जा सकता है।</li>
            <li><b>Breaks, Line Numbers, Hyphenations:</b> लाइन के अंत में बड़े शब्द को हाइफ़न (-) से तोड़कर अगली लाइन में भेजना।</li>
            <li><b>Page Background:</b> Watermark (2 प्रकार: Text व Picture), Page Color, Page Borders।</li>
          </ul>
        </section>
      )}

      {/* 8. References & Mailings */}
      {show('p2-8') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-8" num={8} title="References & Mailings Tab" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Table of Contents:</b> फाइल के शुरुआत में विषय-सूची। <b>Footnote (<Kbd>Ctrl+Alt+F</Kbd>):</b> प्रत्येक पेज के अंत में। <b>Endnote (<Kbd>Ctrl+Alt+D</Kbd>):</b> पूरे डॉक्युमेंट के अंतिम पेज पर।</li>
            <li><b>Captions &amp; Index:</b> चित्र के नीचे विवरण (Caption); Keywords व पेज नंबर की सूची (Index)।</li>
            <li><b>Mailings:</b> Create (Envelopes व Labels)। <b>Mail Merge:</b> एक ही पत्र कई लोगों को भेजना — (1) <b>Master/Main Document</b> (समान सूचना) + (2) <b>Source Document</b> (पते की सूची: Excel, Outlook, MS Access)। <i>PowerPoint को Data Source के रूप में उपयोग नहीं कर सकते।</i></li>
          </ul>
        </section>
      )}

      {/* 9. Review Tab */}
      {show('p2-9') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8] space-y-2">
          <Heading id="p2-9" num={9} title="Review Tab (Proofing, Track Changes, Compare, Protect)" />
          <ul className="list-disc pl-5 space-y-1.5">
            <li><b>Spelling &amp; Grammar (<Kbd>F7</Kbd>):</b> <b>Red</b> underline = Spelling त्रुटि | <b>Green</b> underline = Grammar त्रुटि | <b>Blue</b> line = Hyperlink।</li>
            <li><b>Research (<Kbd>Alt+Click</Kbd>):</b> Dictionary, Encyclopedia व Translator। <b>Thesaurus (<Kbd>Shift+F7</Kbd>):</b> पर्यायवाची शब्द।</li>
            <li><b>Word Count, Translate, New Comment</b>।</li>
            <li><b>Track Changes (<Kbd>Ctrl+Shift+E</Kbd>):</b> बदलाव हमेशा <b>लाल रंग</b> में दिखते हैं; Accept / Reject कर सकते हैं।</li>
            <li><b>Compare &amp; Protect:</b> दो डॉक्युमेंट की तुलना (Compare) तथा अनधिकृत बदलाव रोकना (Protect)।</li>
          </ul>
        </section>
      )}

      {/* 10. All 82 Shortcut Keys */}
      {show('p2-10') && (
        <section className="bg-[#121212] rounded-2xl border border-[#262626] p-5 space-y-3">
          <Heading id="p2-10" num={10} title="MS Word के सभी 82 Shortcut Keys" />
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse border border-[#2A2A2A]">
              <thead>
                <tr className="bg-[#1A2438] text-blue-200">
                  <th className="border border-[#2A2A2A] p-2.5 text-left w-12">S.No.</th>
                  <th className="border border-[#2A2A2A] p-2.5 text-left w-48">Shortcut Key</th>
                  <th className="border border-[#2A2A2A] p-2.5 text-left">Work (हिंदी + English)</th>
                </tr>
              </thead>
              <tbody>
                {SHORTCUTS_82.filter(([k, v]) => !q || k.toLowerCase().includes(q) || v.toLowerCase().includes(q)).map(
                  ([key, work], idx) => (
                    <tr key={idx} className="odd:bg-[#151515]">
                      <td className="border border-[#2A2A2A] p-2 font-mono text-[#71717A]">{idx + 1}</td>
                      <td className="border border-[#2A2A2A] p-2"><Kbd>{key}</Kbd></td>
                      <td className="border border-[#2A2A2A] p-2 text-[#E4E4E7]">{work}</td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

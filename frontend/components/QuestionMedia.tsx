'use client'

/**
 * Renders optional rich media attached to a question or explanation:
 *   - a data table  { caption?, headers[], rows[][] }
 *   - an image      { image (URL or /uploads path), image_caption? }
 * `media` may be the raw JSON string stored in `questions.question_media` / `explanation_media`
 * or an already-parsed object. Renders nothing when there is no media.
 */
export type QuestionMediaData = {
  table?: { caption?: string; headers?: string[]; rows: string[][] }
  image?: string
  image_caption?: string
}

export function parseMedia(media: unknown): QuestionMediaData | null {
  if (!media) return null
  try {
    const m = typeof media === 'string' ? JSON.parse(media) : media
    if (!m || typeof m !== 'object') return null
    const out = m as QuestionMediaData
    if ((!out.table || !Array.isArray(out.table.rows) || out.table.rows.length === 0) && !out.image) return null
    return out
  } catch {
    return null
  }
}

export default function QuestionMedia({ media, className = '' }: { media: unknown; className?: string }) {
  const m = parseMedia(media)
  if (!m) return null
  const t = m.table && Array.isArray(m.table.rows) && m.table.rows.length > 0 ? m.table : null
  return (
    <div className={`space-y-3 ${className}`}>
      {t && (
        <figure className="max-w-full">
          {t.caption && <figcaption className="mb-1.5 text-xs font-semibold text-[#A1A1AA] print:text-neutral-700">{t.caption}</figcaption>}
          <div className="overflow-x-auto rounded-xl border border-[#2F2F33] print:border-neutral-400">
            <table className="w-full min-w-max border-collapse text-sm text-center">
              {t.headers && t.headers.length > 0 && (
                <thead>
                  <tr className="bg-[#1F1F23] print:bg-neutral-200">
                    {t.headers.map((h, i) => (
                      <th key={i} className="border-b border-[#2F2F33] px-3.5 py-2 font-bold text-[#FAFAFA] print:text-black print:border-neutral-400">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {t.rows.map((row, ri) => (
                  <tr key={ri} className={ri % 2 ? 'bg-white/[0.02]' : ''}>
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`border-t border-[#2F2F33] px-3.5 py-2 text-[#E4E4E7] print:text-black print:border-neutral-300 ${ci === 0 ? 'font-semibold' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </figure>
      )}
      {m.image && (
        <figure className="max-w-full">
          <a href={m.image} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.image}
              alt={m.image_caption || 'प्रश्न की छवि'}
              loading="lazy"
              className="max-h-80 w-auto max-w-full rounded-xl border border-[#2F2F33] bg-white object-contain p-1"
            />
          </a>
          {m.image_caption && <figcaption className="mt-1.5 text-xs text-[#A1A1AA]">{m.image_caption}</figcaption>}
        </figure>
      )}
    </div>
  )
}

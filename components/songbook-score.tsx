"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import { Maximize2, X } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import scores from "@/lib/songbook-scores.json"
import amoresCegos from "@/lib/songbook-score-amores-cegos.json"
import noPuzleDaVida from "@/lib/songbook-score-no-puzle-da-vida.json"

type Score = {
  guide: string[][]
  sections: {
    title: string
    lines: { text: string; kind?: string; chords?: [number, string][] }[]
  }[]
}

const songbookScores: Record<string, Score> = {
  ...(scores as unknown as Record<string, Score>),
  "amores-cegos": amoresCegos as unknown as Score,
  "no-puzle-da-vida": noPuzleDaVida as unknown as Score,
}
const chordClass = "font-mono font-bold text-[#a51620]"

function ResponsiveChordLine({ chords, text }: { chords: [number, string][]; text: string }) {
  const firstOffset = chords[0][0]
  const lineWidth = Math.max(text.length, ...chords.map(([offset, chord]) => offset + chord.length))
  const tracks = chords.map(([offset, chord], index) => {
    const nextOffset = chords[index + 1]?.[0] ?? lineWidth
    return `minmax(max-content, ${Math.max(chord.length, nextOffset - offset)}fr)`
  })

  return (
    <p
      className={`grid text-[0.9em] ${chordClass}`}
      style={{
        width: `min(100%, ${lineWidth}ch)`,
        gridTemplateColumns: [...(firstOffset ? [`minmax(0, ${firstOffset}fr)`] : []), ...tracks].join(" "),
      }}
    >
      {firstOffset > 0 && <span aria-hidden="true" />}
      {chords.map(([, chord], index) => <span key={index} className="whitespace-nowrap">{chord}</span>)}
    </p>
  )
}

function WordAlignedChordLine({ chords, text }: { chords: [number, string][]; text: string }) {
  const prefix = text.slice(0, chords[0][0])

  return (
    <div className="flex flex-wrap items-end gap-y-0.5">
      {prefix && <span className="min-w-0 whitespace-pre-wrap wrap-anywhere">{prefix}</span>}
      {chords.map(([offset, chord], index) => (
        <span key={index} className="inline-flex max-w-full min-w-0 flex-col">
          <span className={`text-[0.9em] ${chordClass}`}>{chord}</span>
          <span className="whitespace-pre-wrap wrap-anywhere">{text.slice(offset, chords[index + 1]?.[0])}</span>
        </span>
      ))}
    </div>
  )
}

function ScoreContent({ score, compact = false, wideVerses = false, alignWords = false }: {
  score: Score
  compact?: boolean
  wideVerses?: boolean
  alignWords?: boolean
}) {
  const rowCount = score.sections.reduce(
    (total, section) => total + 1 + section.lines.reduce((rows, line) => rows + (line.chords ? 2 : 1), 0),
    0,
  )
  const columns = wideVerses
    ? "@min-[38rem]/score:columns-2 @min-[74rem]/score:columns-3"
    : `@min-[38rem]/score:columns-2 @min-[46rem]/score:columns-3 ${rowCount >= 68 && score.sections.length >= 4 ? "@min-[65rem]/score:columns-4" : ""}`
  const lineSpacing = compact ? "@min-[38rem]/score:leading-[1.08]" : "@min-[38rem]/score:leading-[1.24]"

  return (
    <div className="@container/score space-y-[0.85em] wrap-anywhere text-[#101610]">
      <div className="rounded-lg border border-[#aebda6] bg-white/60 px-[0.8em] py-[0.5em] text-[0.92em] leading-tight">
        {score.guide.map((line, index) => (
          <p key={index}>
            {line.map((part, position) => (
              <span key={position} className={position % 2 ? chordClass : undefined}>{part}</span>
            ))}
          </p>
        ))}
      </div>
      <div className={`gap-6 ${columns}`}>
        {score.sections.map(({ title, lines }, index) => (
          <section key={index} className={compact ? "mb-[0.55em] break-inside-avoid leading-[1.05]" : "mb-[0.75em] break-inside-avoid"}>
            <h4 className="mb-[0.15em] font-bold">{title}</h4>
            {lines.map(({ text, kind, chords }, lineIndex) => (
              <div key={lineIndex} className={`leading-[1.4] ${lineSpacing}`}>
                {chords?.length ? (
                  <>
                    <div className={alignWords ? undefined : "@min-[38rem]/score:hidden"}>
                      <WordAlignedChordLine chords={chords} text={text} />
                    </div>
                    {!alignWords && (
                      <div className="hidden @min-[38rem]/score:block">
                        {wideVerses ? <ResponsiveChordLine chords={chords} text={text} /> : (
                          <p className={`whitespace-pre text-[0.9em] ${chordClass}`}>
                            {chords.map(([offset, chord], i) => {
                              const previous = chords[i - 1]
                              return " ".repeat(previous ? Math.max(1, offset - previous[0] - previous[1].length) : offset) + chord
                            }).join("")}
                          </p>
                        )}
                        <p>{text}</p>
                      </div>
                    )}
                  </>
                ) : <p className={kind === "sequence" ? chordClass : kind === "repeat" ? "text-[0.92em] italic" : undefined}>{text}</p>}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

const minSize = 16
const maxSize = 22
const controlClass = "inline-flex min-h-11 items-center gap-2 rounded-full border border-[#aebda6] bg-white px-3 text-sm font-semibold text-[#101610] hover:bg-[#e3ecdd]"

function fitScore(viewport: HTMLDivElement, content: HTMLDivElement) {
  let size = maxSize
  while (size > minSize) {
    content.style.fontSize = size + "px"
    if (content.offsetHeight <= viewport.clientHeight) return size
    size--
  }
  content.style.fontSize = minSize + "px"
  return minSize
}

function SizeControl({ label, size, onSizeChange }: { label: string; size: number; onSizeChange: (size: number) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
      {label}
      <input
        type="range"
        min={minSize}
        max={maxSize}
        value={size}
        onChange={event => onSizeChange(event.currentTarget.valueAsNumber)}
        className="h-9 w-20 accent-[#a51620] sm:w-24"
      />
    </label>
  )
}

export function SongbookScore({ id, title }: { id: string; title: string }) {
  const { lang } = useLanguage()
  const [inlineSize, setInlineSize] = useState(minSize)
  const [expandedSize, setExpandedSize] = useState(minSize)
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const headingId = useId()
  const score = songbookScores[id]
  const wideVerses = id === "tatuaxes-na-memoria" || id === "foi-un-bico"
  const alignWords = id === "chiscos-de-amor" || id === "no-rio-da-vida" || id === "amores-cegos" || id === "na-mesa-das-lembranzas" || id === "toda-a-terra-no-cantar" || id === "o-home-da-terra-e-o-vento"

  useLayoutEffect(() => {
    if (!expanded || !dialog.current || !viewport.current || !content.current) return
    if (!dialog.current.open) dialog.current.showModal()
    if (viewport.current.clientWidth >= 640) {
      setExpandedSize(fitScore(viewport.current, content.current))
    }
  }, [expanded])

  if (!score) return null

  const sizeLabel = lang === "gl" ? "Tamaño do texto" : "Tamaño del texto"

  const logo = (
    <Image
      src="/cancioneiros/a-saber-o-que-ven/son-ceibe-agua.webp"
      alt="Son Ceibe"
      width={44}
      height={44}
      className="size-11 shrink-0 rounded-sm"
      unoptimized
    />
  )

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SizeControl label={sizeLabel} size={inlineSize} onSizeChange={setInlineSize} />
        <button type="button" className={controlClass} onClick={() => setExpanded(true)}>
          <Maximize2 className="size-4" aria-hidden="true" />
          {lang === "gl" ? "Vista ampla" : "Vista amplia"}
        </button>
        <div className="ml-auto">{logo}</div>
      </div>
      <div style={{ fontSize: inlineSize }}><ScoreContent score={score} wideVerses={wideVerses} alignWords={alignWords} /></div>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        onClose={() => setExpanded(false)}
        className="fixed inset-0 m-auto h-[95dvh] max-h-none w-[96vw] max-w-[94rem] overflow-hidden rounded-xl border border-[#aebda6] bg-[#eff5eb] text-[#101610] shadow-2xl backdrop:bg-black/60"
      >
        {expanded && (
          <div className="flex h-full min-h-0 flex-col">
            <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#aebda6] px-3 py-2 sm:px-6">
              <div className="flex w-full items-center gap-3 sm:w-auto sm:flex-1">
                <h3 id={headingId} className="min-w-0 flex-1 wrap-anywhere font-serif text-lg leading-tight font-semibold sm:text-xl">{title}</h3>
                <button type="button" className={controlClass} onClick={() => dialog.current?.close()}>
                  <X className="size-4" aria-hidden="true" />
                  {lang === "gl" ? "Pechar" : "Cerrar"}
                </button>
              </div>
              <SizeControl label={sizeLabel} size={expandedSize} onSizeChange={setExpandedSize} />
              <button type="button" className={controlClass} onClick={() => {
                if (viewport.current && content.current) {
                  setExpandedSize(fitScore(viewport.current, content.current))
                  viewport.current.scrollTop = 0
                }
              }}>
                {lang === "gl" ? "Axustar á pantalla" : "Ajustar a la pantalla"}
              </button>
              <div className="hidden sm:block">{logo}</div>
            </header>
            <div ref={viewport} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div ref={content} style={{ fontSize: expandedSize }} className="px-3 py-3 sm:px-6">
                <ScoreContent score={score} compact wideVerses={wideVerses} alignWords={alignWords} />
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}

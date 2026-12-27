"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowLeft, Copy, Download, ExternalLink } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { LyricsPdfButton } from "@/components/lyrics-pdf-button"
import { SongbookScore } from "@/components/songbook-score"
import { SongLyricsBody } from "@/components/song-lyrics-body"
import { lyricPath } from "@/lib/lyric-path"
import type { SongLyric } from "@/lib/lyrics/types"

type SongLyricPageProps = {
  id: string
  song: SongLyric
  isSingle: boolean
  hasChords: boolean
  hasScore: boolean
  pdfHref?: string
  albumName: string
  albumPath?: string
  listenHref?: string
  listenKind: "single" | "album"
}

const labels = {
  gl: {
    back: "Volver ás letras",
    listen: { single: "Escoitar o single", album: "Escoitar o disco" },
    copy: "Copiar ligazón",
    copied: "Ligazón copiada",
    failed: "Non se puido copiar a ligazón",
  },
  es: {
    back: "Volver a las letras",
    listen: { single: "Escuchar el single", album: "Escuchar el disco" },
    copy: "Copiar enlace",
    copied: "Enlace copiado",
    failed: "No se pudo copiar el enlace",
  },
}

export function SongLyricPage({ id, song, isSingle, hasChords, hasScore, pdfHref, albumName, albumPath, listenHref, listenKind }: SongLyricPageProps) {
  const { lang } = useLanguage()
  const text = labels[lang]
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed" | null>(null)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(lyricPath(id), window.location.origin).href)
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  return (
    <article className={`mx-auto px-4 py-10 md:px-6 md:py-14 ${hasScore ? "max-w-6xl" : "max-w-3xl"}`}>
      <Link href="/letras" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />{text.back}
      </Link>
      <header className="mb-7 mt-4">
        <h1 className={"text-balance text-4xl leading-tight md:text-5xl " + (isSingle ? "font-uncial text-accent" : "font-serif font-semibold")}>{song.title}</h1>
        <p className="mt-3 text-muted-foreground">
          Son Ceibe · {albumPath ? <Link href={albumPath} className="underline underline-offset-4 hover:text-foreground">{albumName}</Link> : albumName}
        </p>
        <div className="mt-5 flex flex-wrap items-start gap-3">
          {pdfHref ? (
            <a href={pdfHref} download className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Download className="size-4" aria-hidden="true" />
              {hasChords ? "Descargar PDF con acordes" : "Descargar PDF"}
            </a>
          ) : <LyricsPdfButton songs={[song]} title={song.title} />}
          {listenHref && (
            <a href={listenHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary">
              {text.listen[listenKind]}<ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
          <button type="button" onClick={copyLink} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary">
            <Copy className="size-4" aria-hidden="true" />{text.copy}
          </button>
        </div>
        <p role="status" className="mt-2 text-sm text-muted-foreground">{copyStatus && text[copyStatus]}</p>
      </header>
      <div className="overflow-x-auto rounded-2xl border border-[#cbd8c5] bg-[#eff5eb] px-3 py-5 text-[#101610] sm:px-9 sm:py-7">
        {hasScore ? <SongbookScore id={id} title={song.title} /> : <div lang="gl"><SongLyricsBody song={song} /></div>}
      </div>
    </article>
  )
}

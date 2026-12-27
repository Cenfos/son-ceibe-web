"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Download, Search } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { SongbookScore } from "@/components/songbook-score"
import { SongLyricsBody } from "@/components/song-lyrics-body"
import { SpotifyTrackLink } from "@/components/spotify-track-link"
import { songbookAlbumPdf, songbookSongPdf } from "@/lib/songbook-downloads"
import { loadLyric } from "@/lib/load-lyric"
import { lyricCollectionPath, lyricPath } from "@/lib/lyric-path"
import type { SongLyric } from "@/lib/lyrics/types"
import type { LyricIndexEntry, LyricCollection } from "@/lib/lyrics-library-types"

const pdfClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-60"
const collectionLinkClass = "inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3 text-sm font-semibold hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"

function PdfDownload({ ids, title, collection = false, href }: { ids: string[]; title: string; collection?: boolean; href?: string }) {
  const { lang } = useLanguage()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function download() {
    setBusy(true)
    setFailed(false)
    try {
      const { downloadSongbookResultsPdf } = await import("@/lib/lyrics-pdf")
      await downloadSongbookResultsPdf(ids, title)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  const hasPublishedPdfs = ids.every(id => Boolean(songbookSongPdf(id)))
  const pdfLabel = hasPublishedPdfs ? "PDF con acordes" : "PDF"
  if (href) return <a href={href} download aria-label={pdfLabel + " · " + title} className={pdfClass}><Download className="size-4" aria-hidden="true" />{collection ? (lang === "gl" ? "PDF do cancioneiro" : "PDF del cancionero") : "PDF"}</a>
  return <div className="shrink-0"><button type="button" onClick={download} disabled={busy || !ids.length} aria-label={pdfLabel + " · " + title} className={pdfClass}><Download className="size-4" aria-hidden="true" />{busy ? "Preparando…" : collection ? pdfLabel : "PDF"}</button>{failed && <p role="alert" className="mt-2 max-w-xs text-sm text-destructive">{lang === "gl" ? "Non se puido crear o PDF. Téntao de novo." : "No se pudo crear el PDF. Inténtalo de nuevo."}</p>}</div>
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

export function LyricsLibrary({ index, collections, activeCollection }: {
  index: LyricIndexEntry[]
  collections: LyricCollection[]
  activeCollection?: LyricCollection | "all"
}) {
  const { lang } = useLanguage()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<Record<string, SongLyric>>({})
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const collection = activeCollection === "all" ? undefined : activeCollection
  const searching = query.trim().length > 0
  const visible = index.filter(song => (!collection || song.collections.includes(collection.title)) && (!searching || normalize(song.title).includes(normalize(query.trim()))))
  const showResults = Boolean(activeCollection) || searching
  const title = collection?.title ?? (lang === "gl" ? "Todas as cancións" : "Todas las canciones")
  const allSongsLabel = lang === "gl" ? "Ver todas as cancións" : "Ver todas las canciones"
  async function fetchSong(id: string) {
    setPending(previous => ({ ...previous, [id]: true })); setErrors(previous => ({ ...previous, [id]: false }))
    try { const song = await loadLyric(id); setLoaded(previous => ({ ...previous, [id]: song })) }
    catch { setErrors(previous => ({ ...previous, [id]: true })) }
    finally { setPending(previous => ({ ...previous, [id]: false })) }
  }
  function toggle(id: string) {
    if (open === id) { setOpen(null); return }
    setOpen(id)
    if (!songbookSongPdf(id) && !loaded[id] && !pending[id]) void fetchSong(id)
  }
  return <section className={`mx-auto px-4 md:px-6 ${activeCollection ? "max-w-5xl py-5 md:py-8" : "max-w-6xl py-12 md:py-16"}`}>
    {activeCollection ? (
      <header>
        <nav className="mb-4 flex flex-wrap items-center gap-2" aria-label="Navegación de letras">
          <a href="/letras" className={collectionLinkClass}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {lang === "gl" ? "Volver aos discos" : "Volver a los discos"}
          </a>
          {collection && <a href={lyricCollectionPath("todas")} className={collectionLinkClass + " text-primary"}>{allSongsLabel}</a>}
        </nav>
        <h1 className={`text-balance font-uncial text-3xl leading-tight md:text-5xl ${collection && !collection.singles ? "text-accent" : "text-flag-blue"}`}>{title}</h1>
      </header>
    ) : (
      <header className="mx-auto max-w-2xl text-center"><h1 className="font-uncial text-4xl text-flag-blue md:text-5xl">Letras</h1><p className="mt-4 text-pretty text-2xl leading-snug text-accent">{lang === "gl" ? "Escolle un disco ou busca a túa canción. Letras para ler, cantar e levar contigo en PDF." : "Elige un disco o busca tu canción. Letras para leer, cantar y llevar contigo en PDF."}</p></header>
    )}
    <div className={`relative max-w-xl ${activeCollection ? "my-4" : "mx-auto mb-8 mt-8"}`}>
      <label htmlFor="library-search" className="sr-only">{lang === "gl" ? "Buscar canción polo título" : "Buscar canción por título"}</label>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input id="library-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setOpen(null) }} placeholder={lang === "gl" ? "Que canción buscas?" : "¿Qué canción buscas?"} className="min-h-12 w-full rounded-full border border-border bg-card py-3 pl-12 pr-5 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25" />
    </div>
    {!showResults ? <>
      <nav aria-label={lang === "gl" ? "Escoller colección" : "Elegir colección"} className="grid gap-4 sm:grid-cols-3">
        {collections.map(item => (
          <a key={item.id} href={lyricCollectionPath(item.id)} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <Image src={item.cover} alt="" width={160} height={160} sizes="80px" className="size-20 shrink-0 rounded-lg object-cover shadow-sm" />
            <span className="min-w-0"><span className={`block font-uncial text-2xl leading-tight group-hover:underline ${item.singles ? "text-flag-blue" : "text-accent"}`}>{item.title}</span><span className="mt-2 block text-sm text-muted-foreground">{item.count + " letras"}</span></span>
          </a>
        ))}
      </nav>
      <div className="mt-5 flex justify-center">
        <a href={lyricCollectionPath("todas")} className={collectionLinkClass + " text-primary"}>{allSongsLabel}</a>
      </div>
      <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-dashed border-border px-6 py-10 text-center"><BookOpen className="mx-auto size-8 text-accent" aria-hidden="true" /><h2 className="mt-4 font-serif text-2xl font-semibold">{lang === "gl" ? "Cada canción ten a súa historia" : "Cada canción tiene su historia"}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{lang === "gl" ? "Escolle unha colección de arriba ou escribe un título no buscador para empezar." : "Elige una colección de arriba o escribe un título en el buscador para empezar."}</p></div>
    </> : <div>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <div>
          {!activeCollection && <h2 className="mb-1 font-uncial text-2xl text-flag-blue">{lang === "gl" ? "Resultados da busca" : "Resultados de la búsqueda"}</h2>}
          <p role="status" className="text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "canción" : lang === "gl" ? "cancións" : "canciones"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {collection && <Link prefetch={false} href={collection.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">{collection.singles ? "Ver singles" : (lang === "gl" ? "Escoitar o disco" : "Escuchar el disco")}<ArrowRight className="size-4" aria-hidden="true" /></Link>}
          {!activeCollection && <a href={lyricCollectionPath("todas")} className={collectionLinkClass + " text-primary"}>{allSongsLabel}</a>}
          {visible.length > 0 && <PdfDownload ids={visible.map(song => song.id)} title={searching ? title + " - " + query.trim() : title} collection href={searching ? undefined : songbookAlbumPdf(collection?.id)} />}
        </div>
      </header>
      {!visible.length && <p className="rounded-xl border border-border bg-card p-7 text-center text-muted-foreground">{lang === "gl" ? "Non atopamos cancións con ese título. Proba con outra palabra." : "No encontramos canciones con ese título. Prueba otra palabra."}</p>}
      <div className="space-y-3">
        {visible.map(song => {
          const pdf = songbookSongPdf(song.id)
          const hasChords = song.hasChords || Boolean(pdf)
          const isOpen = open === song.id
          const panelId = "lyric-panel-" + song.id
          const previewLabel = isOpen ? (lang === "gl" ? "Pechar" : "Cerrar") : hasChords ? "Ver letra con acordes" : "Ver letra"
          return (
            <article key={song.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center gap-3 p-4 sm:px-5">
                <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(song.id)} className="group grid min-h-12 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  <span className="min-w-0">
                    <span className="block font-uncial text-2xl leading-tight text-accent group-hover:underline">{song.title}</span>
                    {song.album !== collection?.title && <span className="mt-1 block text-xs text-muted-foreground">{song.album}</span>}
                    <span className="mt-1.5 block text-sm font-medium">{previewLabel}</span>
                  </span>
                  <ChevronDown className={"size-5 transition-transform " + (isOpen ? "rotate-180" : "")} aria-hidden="true" />
                </button>
                <PdfDownload ids={[song.id]} title={song.title} href={pdf} />
              </div>
              {isOpen && (
                <div id={panelId} aria-busy={pending[song.id]} className="border-t border-[#cbd8c5] bg-[#eff5eb] px-3 py-5 text-[#101610] sm:px-9 sm:py-7">
                  <div className={pdf ? undefined : "mx-auto max-w-2xl"}>
                    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <SpotifyTrackLink id={song.id} preferSingle={collection?.singles} />
                      <Link href={lyricPath(song.id)} prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
                        {lang === "gl" ? "Abrir páxina da canción" : "Abrir página de la canción"}<ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                    {pdf ? <SongbookScore key={song.id} id={song.id} title={song.title} /> : <>
                      {pending[song.id] && <p role="status">Cargando letra…</p>}
                      {errors[song.id] && <div role="alert"><p>{lang === "gl" ? "Non se puido cargar a letra." : "No se pudo cargar la letra."}</p><button type="button" onClick={() => void fetchSong(song.id)} className="mt-3 rounded-full border border-[#aebda6] px-5 py-2 font-semibold">{lang === "gl" ? "Tentar de novo" : "Reintentar"}</button></div>}
                      {loaded[song.id] && <>
                        <header className="mb-6 border-b border-[#cbd8c5] pb-5 text-center">
                          <Image src="/son-ceibe-logo.webp" alt="Son Ceibe" width={56} height={56} className="mx-auto mb-3 size-14 rounded-full" />
                          <h3 className="font-serif text-2xl font-semibold">{song.title}</h3>
                          <p className="mt-2 text-sm text-[#4f5d4c]">{song.album}</p>
                        </header>
                        <SongLyricsBody song={loaded[song.id]} />
                      </>}
                    </>}
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>}
  </section>
}

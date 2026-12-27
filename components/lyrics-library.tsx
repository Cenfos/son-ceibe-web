"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowRight, BookOpen, ChevronDown, Download, Guitar, Search, X } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { SongbookScore } from "@/components/songbook-score"
import { SongLyricsBody } from "@/components/song-lyrics-body"
import { songbookAlbumPdf, songbookSongPdf } from "@/lib/songbook-downloads"
import { loadLyric } from "@/lib/load-lyric"
import { lyricPath } from "@/lib/lyric-path"
import type { SongLyric } from "@/lib/lyrics/types"
import type { LyricIndexEntry, LyricCollection } from "@/lib/lyrics-library-types"

const pdfClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-60"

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

export function LyricsLibrary({ index, collections }: { index: LyricIndexEntry[]; collections: LyricCollection[] }) {
  const { lang } = useLanguage()
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [loaded, setLoaded] = useState<Record<string, SongLyric>>({})
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const collection = collections.find(item => item.id === selected)
  const searching = query.trim().length > 0
  const visible = index.filter(song => (!collection || song.collections.includes(collection.title)) && (!searching || normalize(song.title).includes(normalize(query.trim()))))
  const showResults = !!selected || searching
  const title = collection?.title ?? (lang === "gl" ? "Todas as cancións" : "Todas las canciones")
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
  function select(id: string) { setSelected(id); setQuery(""); setOpen(null) }
  return <section className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
    <header className="mx-auto max-w-2xl text-center"><h1 className="font-uncial text-4xl text-flag-blue md:text-5xl">Letras</h1><p className="mt-4 text-pretty text-2xl leading-snug text-accent">{lang === "gl" ? "Escolle un disco ou busca a túa canción. Letras para ler, cantar e levar contigo en PDF." : "Elige un disco o busca tu canción. Letras para leer, cantar y llevar contigo en PDF."}</p></header>
    <div className="relative mx-auto mb-10 mt-8 max-w-xl"><label htmlFor="library-search" className="sr-only">{lang === "gl" ? "Buscar canción polo título" : "Buscar canción por título"}</label><Search className="pointer-events-none absolute left-4 top-4 size-5 text-muted-foreground" aria-hidden="true" /><input id="library-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setOpen(null) }} placeholder={lang === "gl" ? "Que canción buscas?" : "¿Qué canción buscas?"} className="min-h-14 w-full rounded-full border border-border bg-card py-3 pl-12 pr-5 text-base outline-none focus:border-accent focus:ring-2 focus:ring-accent/25" /></div>
    <div role="group" aria-label={lang === "gl" ? "Escoller colección" : "Elegir colección"} className="grid gap-4 sm:grid-cols-3">{collections.map(item => <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => select(item.id)} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-secondary aria-pressed:border-accent aria-pressed:bg-secondary aria-pressed:ring-1 aria-pressed:ring-accent"><Image src={item.cover} alt="" width={160} height={160} sizes="80px" className="size-20 shrink-0 rounded-lg object-cover shadow-sm" /><span className="min-w-0"><span className="block font-serif text-xl font-semibold leading-snug">{item.title}</span><span className="mt-2 block text-sm text-muted-foreground">{item.count + " letras"}</span></span></button>)}</div>
    <div className="mt-5 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => select("all")} aria-pressed={selected === "all"} className="min-h-11 rounded-full border border-border px-5 py-2 text-sm font-semibold hover:bg-secondary aria-pressed:bg-secondary">{lang === "gl" ? "Ver todas as cancións" : "Ver todas las canciones"}</button>{selected && <button type="button" onClick={() => { setSelected(null); setQuery(""); setOpen(null) }} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground"><X className="size-4" />{lang === "gl" ? "Limpar selección" : "Limpiar selección"}</button>}</div>
    {!showResults ? <div className="mx-auto mt-12 max-w-xl rounded-2xl border border-dashed border-border px-6 py-10 text-center"><BookOpen className="mx-auto size-8 text-accent" aria-hidden="true" /><h2 className="mt-4 font-serif text-2xl font-semibold">{lang === "gl" ? "Cada canción ten a súa historia" : "Cada canción tiene su historia"}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{lang === "gl" ? "Escolle unha colección de arriba ou escribe un título no buscador para empezar." : "Elige una colección de arriba o escribe un título en el buscador para empezar."}</p></div> : <div className="mt-12">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-5"><div><h2 className="font-serif text-3xl font-semibold">{title}</h2><p role="status" className="mt-2 text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? (lang === "gl" ? "canción" : "canción") : (lang === "gl" ? "cancións" : "canciones")}{searching ? ' · "' + query.trim() + '"' : ""}</p>{collection && <Link prefetch={false} href={collection.href} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold hover:underline">{collection.singles ? (lang === "gl" ? "Ver singles" : "Ver singles") : (lang === "gl" ? "Escoitar e coñecer o disco" : "Escuchar y conocer el disco")}<ArrowRight className="size-4" /></Link>}</div>{visible.length > 0 && <PdfDownload ids={visible.map(song => song.id)} title={searching ? title + " - " + query.trim() : title} collection href={searching ? undefined : songbookAlbumPdf(collection?.id)} />}</header>
      {!visible.length && <p className="rounded-xl border border-border bg-card p-7 text-center text-muted-foreground">{lang === "gl" ? "Non atopamos cancións con ese título. Proba con outra palabra ou limpa a selección." : "No encontramos canciones con ese título. Prueba otra palabra o limpia la selección."}</p>}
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
                <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(song.id)} className="grid min-h-12 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 text-left sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                  <span className="min-w-0">
                    <span className="block font-serif text-xl font-semibold">{song.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{song.album}</span>
                  </span>
                  <span className="col-start-1 row-start-2 flex items-center gap-2 text-sm font-medium sm:col-start-2 sm:row-start-1 sm:text-muted-foreground">
                    {hasChords && <Guitar className="hidden size-4 text-accent sm:block" aria-hidden="true" />}
                    {previewLabel}
                  </span>
                  <ChevronDown className={"col-start-2 row-span-2 row-start-1 size-5 transition-transform sm:col-start-3 sm:row-span-1 " + (isOpen ? "rotate-180" : "")} aria-hidden="true" />
                </button>
                <PdfDownload ids={[song.id]} title={song.title} href={pdf} />
              </div>
              {isOpen && (
                <div id={panelId} aria-busy={pending[song.id]} className="border-t border-[#cbd8c5] bg-[#eff5eb] px-3 py-5 text-[#101610] sm:px-9 sm:py-7">
                  <div className={pdf ? undefined : "mx-auto max-w-2xl"}>
                    <Link href={lyricPath(song.id)} prefetch={false} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">
                      {lang === "gl" ? "Abrir páxina da canción" : "Abrir página de la canción"}<ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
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

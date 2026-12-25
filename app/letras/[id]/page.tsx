import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageLayout } from "@/components/page-layout"
import { SongLyricPage } from "@/components/song-lyric-page"
import { albumPath } from "@/lib/album-path"
import { albums, singles } from "@/lib/content"
import { lyricPath } from "@/lib/lyric-path"
import { lyricIndex, publicLyricRecords } from "@/lib/lyrics-library"
import { lyricSlug, songbookSongPdf } from "@/lib/songbook-downloads"
import scores from "@/lib/songbook-scores.json"

type LyricPageProps = { params: Promise<{ id: string }> }
type PublishedScore = {
  sections: { lines: { text: string; chords?: readonly unknown[]; kind?: string }[] }[]
}

const publishedScores: Partial<Record<string, PublishedScore>> = scores

function getLyric(id: string) {
  const entry = publicLyricRecords.find(record => record.id === id)
  if (!entry) notFound()

  const score = publishedScores[id]
  const hasChords = entry.song.hasChords || Boolean(score?.sections.some(({ lines }) =>
    lines.some(({ chords, kind }) => Boolean(chords?.length) || kind === "sequence"),
  ))
  const single = singles.find(item => lyricSlug(item.title) === id)
  return { song: entry.song, single, hasChords, hasScore: Boolean(score), pdfHref: songbookSongPdf(id) }
}

export const dynamicParams = false

export function generateStaticParams() {
  return publicLyricRecords.map(({ id }) => ({ id }))
}

export async function generateMetadata({ params }: LyricPageProps): Promise<Metadata> {
  const { id } = await params
  const { song, single, hasChords } = getLyric(id)
  const title = `${song.title} · Letra de Son Ceibe`
  const description = hasChords
    ? `Letra e acordes de «${song.title}», de Son Ceibe. Le a canción e descárgaa en PDF.`
    : `Letra de «${song.title}», de Son Ceibe. Le a canción e descárgaa en PDF.`
  const url = lyricPath(id)
  const images = single ? [{ url: single.cover, alt: single.title + " · Son Ceibe" }] : undefined

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, locale: "gl_ES", siteName: "Son Ceibe", images },
    twitter: images ? { card: "summary", title, description, images } : undefined,
  }
}

export default async function LyricPage({ params }: LyricPageProps) {
  const { id } = await params
  const { song, single, hasChords, hasScore, pdfHref } = getLyric(id)
  const albumName = lyricIndex.find(entry => entry.id === id)?.album ?? song.album
  const album = albums.find(item => item.title === albumName)
  const singleHref = single?.links.spotify || single?.links.youtubeMusic || single?.links.appleMusic || single?.links.youtube || single?.links.bandcamp
  const albumHref = album?.links.spotify || album?.links.youtubeMusic || album?.links.appleMusic || album?.links.amazonMusic

  return (
    <PageLayout>
      <SongLyricPage
        id={id}
        song={song}
        isSingle={Boolean(single)}
        hasChords={hasChords}
        hasScore={hasScore}
        pdfHref={pdfHref}
        albumName={albumName}
        albumPath={album && albumPath(album)}
        listenHref={singleHref || albumHref}
        listenKind={singleHref ? "single" : "album"}
      />
    </PageLayout>
  )
}

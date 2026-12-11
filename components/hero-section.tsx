"use client"

import Link from "next/link"
import { ArrowRight, Play } from "lucide-react"
import { HeroCoastImage, HeroWordmarkImage } from "@/components/hero-images"
import { useLanguage } from "@/components/language-provider"
import { SpotifyEmbed } from "@/components/spotify-embed"
import { albumPath } from "@/lib/album-path"
import { albums } from "@/lib/content"

export function HeroSection() {
  const { tr } = useLanguage()
  const album = albums[0]
  const listenUrl = album && (
    album.links.spotify || album.links.youtubeMusic || album.links.amazonMusic ||
    album.links.appleMusic || album.links.youtube || album.links.bandcamp
  )
  const listenLabel = album && (tr.hero.listen + " " + album.title)

  return (
    <section
      id="top"
      className="relative flex min-h-[72svh] items-center justify-center overflow-hidden pb-14 pt-24 sm:pb-20 sm:pt-28"
    >
      <div className="absolute inset-0">
        <HeroCoastImage priority portraitCrop />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/65 to-background/25" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center md:px-6">
        <h1 className="sr-only">Son Ceibe</h1>
        <HeroWordmarkImage />
        <p className="mt-4 text-xl font-medium tracking-wide text-accent sm:text-2xl">
          {tr.hero.tagline}
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-lg leading-relaxed text-foreground sm:mt-4">
          {tr.hero.subtitle}
        </p>

        {album && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
            {album.spotifyAlbumId ? (
              <SpotifyEmbed albumId={album.spotifyAlbumId} title={album.title} autoPlay heroButtonLabel={listenLabel} />
            ) : listenUrl ? (
              <a href={listenUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:px-6">
                <Play className="size-4 shrink-0 fill-current" aria-hidden="true" />
                {listenLabel}
              </a>
            ) : null}
            <Link href={albumPath(album) + "#cancions"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary sm:px-6">
              {tr.hero.viewSongs}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

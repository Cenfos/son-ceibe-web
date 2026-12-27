"use client"

import type { MouseEvent } from "react"
import { ExternalLink } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { spotifyTrackHref } from "@/lib/spotify-tracks"

function openSpotifyWindow(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  if (!window.matchMedia("(pointer: fine)").matches || window.screen.availWidth < 768) return

  const width = 440
  const height = Math.min(620, Math.max(240, window.screen.availHeight - 80))
  const left = window.screenX + Math.max(0, window.outerWidth - width - 16)
  const top = window.screenY + 36
  const spotifyWindow = window.open("", "_blank", `popup,width=${width},height=${height},left=${left},top=${top}`)
  if (!spotifyWindow) return
  spotifyWindow.opener = null
  spotifyWindow.location.replace(event.currentTarget.href)
  event.preventDefault()
}

export function SpotifyTrackLink({ id, preferSingle }: { id: string; preferSingle?: boolean }) {
  const { lang } = useLanguage()
  const href = spotifyTrackHref(id, preferSingle)
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={openSpotifyWindow}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {lang === "gl" ? "Escoitar en Spotify" : "Escuchar en Spotify"}
      <ExternalLink className="size-4 text-primary" aria-hidden="true" />
      <span className="sr-only">{lang === "gl" ? " (abre á parte)" : " (abre aparte)"}</span>
    </a>
  )
}

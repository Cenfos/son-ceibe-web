import type { MetadataRoute } from "next"
import { albumPath } from "@/lib/album-path"
import { albums } from "@/lib/content"
import { lyricPath } from "@/lib/lyric-path"
import { publicLyricRecords } from "@/lib/lyrics-library"
import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/musica", "/albums", "/singles", "/videos", "/letras", "/grupo", "/contacto"]

  return [...pages, ...albums.map(albumPath), ...publicLyricRecords.map(({ id }) => lyricPath(id))].map(path => ({
    url: new URL(path, siteUrl).href,
  }))
}

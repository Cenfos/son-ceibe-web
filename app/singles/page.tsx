import type { Metadata } from "next"
import { AlbumsSection } from "@/components/albums-section"
import { PageLayout } from "@/components/page-layout"
import { MusicNavigation } from "@/components/music-navigation"
import { singleLyricPaths } from "@/lib/lyrics-library"

export const metadata: Metadata = { title: "Singles · Son Ceibe" }

export default function Page() {
  return <PageLayout><MusicNavigation /><AlbumsSection mode="singles" singleLyricPaths={singleLyricPaths} /></PageLayout>
}

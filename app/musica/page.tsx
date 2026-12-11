import { AlbumsSection } from "@/components/albums-section"
import { PageLayout } from "@/components/page-layout"

import { MusicNavigation } from "@/components/music-navigation"
import { singleLyricPaths } from "@/lib/lyrics-library"

export default function MusicPage() {
  return <PageLayout><MusicNavigation /><AlbumsSection singleLyricPaths={singleLyricPaths} /></PageLayout>
}

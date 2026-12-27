import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LyricsLibrary } from "@/components/lyrics-library"
import { PageLayout } from "@/components/page-layout"
import { lyricCollections, lyricIndex } from "@/lib/lyrics-library"

type CollectionPageProps = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return [...lyricCollections.map(({ id }) => ({ id })), { id: "todas" }]
}

function getCollection(id: string) {
  if (id === "todas") return "all"
  const collection = lyricCollections.find(item => item.id === id)
  if (!collection) notFound()
  return collection
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const collection = getCollection((await params).id)
  return {
    title: collection === "all" ? "Todas as cancións · Letras de Son Ceibe" : collection.title + " · Letras de Son Ceibe",
  }
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { id } = await params
  const collection = getCollection(id)
  return (
    <PageLayout>
      <LyricsLibrary key={id} index={lyricIndex} collections={lyricCollections} activeCollection={collection} />
    </PageLayout>
  )
}

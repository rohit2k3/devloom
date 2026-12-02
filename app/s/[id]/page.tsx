import { notFound } from "next/navigation"
import { Metadata } from "next"
import { getPortraitShare } from "@/lib/ascii-portrait-shares"
import { AnimatedAsciiPortrait } from "@/components/tools/animated-ascii-portrait"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Animated ASCII Portrait",
  robots: {
    index: false,
    follow: false,
  },
}

interface SharedPortraitPageProps {
  params: Promise<{ id: string }>
}

export default async function SharedPortraitPage({ params }: SharedPortraitPageProps) {
  const { id } = await params
  const share = await getPortraitShare(id)

  if (!share) {
    notFound()
  }

  return (
    <AnimatedAsciiPortrait
      standalone
      initialShare={{
        i: share.i,
        t: share.t,
        s: share.s,
      }}
    />
  )
}

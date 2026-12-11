// Serve the pre-sized images directly because Next.js image optimization is disabled.
const coastSrcSet = [768, 1120, 1440, 1672]
  .map(width => `/hero/coast-${width}.webp ${width}w`).join(", ")
const portraitCoastSrcSet = [480, 668]
  .map(width => `/hero/coast-portrait-${width}.webp ${width}w`).join(", ")
const wordmarkSrcSet = [384, 640, 960, 1200, 1698]
  .map(width => `/hero/wordmark-${width}.webp ${width}w`).join(", ")

type CoastImageProps = {
  alt?: string
  className?: string
  sizes?: string
  priority?: boolean
  portraitCrop?: boolean
}

export function HeroCoastImage({
  alt = "",
  className = "absolute inset-0 size-full object-cover object-[80%_40%] md:object-[50%_40%]",
  sizes = "max(100vw, 143vh)",
  priority = false,
  portraitCrop = false,
}: CoastImageProps) {
  return (
    <picture>
      {portraitCrop && (
        <source
          media="(max-width: 600px) and (orientation: portrait)"
          srcSet={portraitCoastSrcSet}
          sizes="max(100vw, 56vh)"
        />
      )}
      <img
        src="/hero/coast-1120.webp"
        srcSet={coastSrcSet}
        sizes={sizes}
        alt={alt}
        width={1672}
        height={941}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  )
}

type WordmarkProps = {
  className?: string
  sizes?: string
}

export function HeroWordmarkImage({
  className = "mx-auto h-auto w-full max-w-[580px] drop-shadow-[0_3px_3px_rgba(0,0,0,0.65)]",
  sizes = "(max-width: 612px) calc(100vw - 32px), 580px",
}: WordmarkProps) {
  return (
    <img
      src="/hero/wordmark-640.webp"
      srcSet={wordmarkSrcSet}
      sizes={sizes}
      alt=""
      aria-hidden="true"
      width={1698}
      height={926}
      className={className}
      fetchPriority="high"
      decoding="async"
    />
  )
}

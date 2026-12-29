const files = import.meta.glob<string>('../images/*.webp', { eager: true, import: 'default', query: '?url' })

/** Every picture is taken in a window of this width, at double scale. */
const WIDTH = 1280

type Props = {
  /** The name of a file in `images`. */
  name: string
  /** Of the window. The page keeps the space free while the picture loads. */
  height: number
  alt: string
  caption: string
}

/** A page of the product, with the sample data. */
export function Screenshot({ name, height, alt, caption }: Props) {
  const src = files[`../images/${name}.webp`]
  // Stops the build, so a page never goes out without its picture
  if (!src) throw new Error(`There is no picture called ${name}`)
  return (
    <figure className="screenshot">
      {/* The text in it is small on a narrow screen, so the picture opens in full size */}
      <a href={src}>
        <img src={src} alt={alt} width={WIDTH} height={height} loading="lazy" />
      </a>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

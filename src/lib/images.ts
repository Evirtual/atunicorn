const cloudinaryDeliveryUrl = (source: string | undefined, transformation: string) => {
  if (!source?.includes('res.cloudinary.com/') || !source.includes('/image/upload/')) {
    return source ?? ''
  }
  return source.replace('/image/upload/', `/image/upload/${transformation}/`)
}

export const cloudinarySquareUrl = (source: string | undefined, size: number) =>
  cloudinaryDeliveryUrl(source, `f_auto,q_auto,c_fill,w_${size},h_${size}`)

export const cloudinaryFitUrl = (source: string | undefined, size: number) =>
  cloudinaryDeliveryUrl(source, `f_auto,q_auto,c_limit,w_${size},h_${size}`)

/** GIFs are fitted rather than cropped, so the animation is not chopped up. */
export const cloudinaryFeedUrl = (source: string | undefined, size: number) =>
  /\.gif(?:$|[?#])/i.test(source ?? '')
    ? cloudinaryFitUrl(source, size)
    : cloudinarySquareUrl(source, size)

export const isCloudinaryUrl = (url: string | undefined) =>
  String(url ?? '').includes('res.cloudinary.com')

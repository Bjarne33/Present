export class PhotoReadError extends Error {
  constructor(cause?: unknown) {
    super('Could not read this photo', { cause })
    this.name = 'PhotoReadError'
  }
}

export type ResizedPhoto = { blob: Blob; width: number; height: number }

export function fitWithin(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

type Decoded = {
  source: CanvasImageSource
  width: number
  height: number
  release: () => void
}

async function decode(file: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      })
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      }
    } catch {
      // Some formats (e.g. HEIC on Safari) only decode through an <img>.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw new PhotoReadError(error)
  }
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new PhotoReadError())),
      'image/jpeg',
      quality,
    ),
  )
}

// Scales the photo so its long edge is at most maxEdge and re-encodes it as JPEG under maxBytes.
export async function resizePhoto(
  file: Blob,
  { maxEdge = 2048, maxBytes = 5 * 1024 * 1024 } = {},
): Promise<ResizedPhoto> {
  if (file.type && !file.type.startsWith('image/')) throw new PhotoReadError()
  const image = await decode(file)
  const canvas = document.createElement('canvas')
  try {
    if (image.width < 1 || image.height < 1) throw new PhotoReadError()
    const size = fitWithin(image.width, image.height, maxEdge)
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) throw new PhotoReadError()
    // JPEG has no transparency; without a fill, transparent areas turn black.
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, size.width, size.height)
    context.drawImage(image.source, 0, 0, size.width, size.height)

    for (const quality of [0.85, 0.7, 0.55]) {
      const blob = await toJpeg(canvas, quality)
      if (blob.size <= maxBytes) return { blob, ...size }
    }
    throw new PhotoReadError()
  } finally {
    image.release()
    // iOS keeps canvas memory until the canvas is shrunk.
    canvas.width = 0
    canvas.height = 0
  }
}

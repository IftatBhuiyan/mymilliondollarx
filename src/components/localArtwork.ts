export const MAX_LOCAL_ARTWORK_BYTES = 5 * 1024 * 1024

const acceptedArtworkTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

const artworkSignatureBytes = 12

const acceptedExtensionByType: Readonly<Record<string, RegExp>> = {
  'image/jpeg': /\.jpe?g$/i,
  'image/png': /\.png$/i,
  'image/webp': /\.webp$/i,
}

export type DecodedLocalArtwork = {
  readonly blob: Blob
  readonly name: string
  readonly width: number
  readonly height: number
}

export class LocalArtworkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LocalArtworkError'
  }
}

/**
 * Decodes local artwork before it can enter placement state. The original
 * bytes stay in memory so alpha and image quality are not changed by an
 * unnecessary re-encode.
 */
export async function decodeLocalArtwork(
  file: File,
): Promise<DecodedLocalArtwork> {
  const extensionPattern = acceptedExtensionByType[file.type]
  if (
    !acceptedArtworkTypes.has(file.type) ||
    !extensionPattern?.test(file.name)
  ) {
    throw new LocalArtworkError(
      'Choose a PNG, JPEG, or WebP image whose file type matches its extension.',
    )
  }

  if (file.size > MAX_LOCAL_ARTWORK_BYTES) {
    throw new LocalArtworkError(
      'Artwork must be 5 MB or smaller for this local preview.',
    )
  }

  const signatureType = artworkTypeFromSignature(
    new Uint8Array(await file.slice(0, artworkSignatureBytes).arrayBuffer()),
  )
  if (signatureType !== file.type) {
    throw new LocalArtworkError(
      'The image contents do not match the selected PNG, JPEG, or WebP file type.',
    )
  }

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: 'from-image',
    })
    const width = bitmap.width
    const height = bitmap.height
    bitmap.close()

    if (width < 1 || height < 1) {
      throw new Error('The image has no drawable pixels.')
    }

    return { blob: file, name: file.name, width, height }
  } catch {
    throw new LocalArtworkError(
      'That image could not be decoded. Choose a valid PNG, JPEG, or WebP file.',
    )
  }
}

function artworkTypeFromSignature(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg'
  }
  if (
    bytes.length >= 12 &&
    ascii(bytes, 0, 4) === 'RIFF' &&
    ascii(bytes, 8, 12) === 'WEBP'
  ) {
    return 'image/webp'
  }
  return null
}

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.slice(start, end))
}

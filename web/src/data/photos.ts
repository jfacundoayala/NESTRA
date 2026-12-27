/** Photos somebody adds to their own post. They are read, made small and kept in this browser: none of this leaves it. */
export const PHOTOS_MAX = 5
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** The largest file we open, in megabytes. A photo of a phone is well under it. */
export const FILE_MAX = 25

/** The longest side and the quality, from the best to the smallest we accept. */
const TRIES = [[960, 0.8], [800, 0.72], [640, 0.65], [480, 0.6]] as const
/** The characters one photo may take. Five of them leave room for the rest of what the browser keeps, which is around five million. */
export const PHOTO_ROOM = 260_000

export type Wrong = 'postBadType' | 'postTooBig'
export const wrongFile = ({ type, size }: Pick<File, 'type' | 'size'>): Wrong | undefined =>
  !PHOTO_TYPES.includes(type) ? 'postBadType' : size > FILE_MAX * 1e6 ? 'postTooBig' : undefined

/** The size of a picture once its longest side is at most `side`. It never grows. */
export function within(w: number, h: number, side: number) {
  const less = Math.min(1, side / Math.max(w, h))
  return { w: Math.max(1, Math.round(w * less)), h: Math.max(1, Math.round(h * less)) }
}

/** A small copy of a photo, as text. Drawing it again also leaves out where and when it was taken. */
export async function shrink(file: Blob): Promise<string> {
  const image = await createImageBitmap(file)
  try {
    let text = ''
    for (const [side, quality] of TRIES) {
      const { w, h } = within(image.width, image.height, side)
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      const paper = canvas.getContext('2d')!
      // A PNG with nothing behind it would come out black as JPG.
      paper.fillStyle = '#fff'
      paper.fillRect(0, 0, w, h)
      paper.drawImage(image, 0, 0, w, h)
      text = canvas.toDataURL('image/webp', quality)
      // Some browsers do not write WebP and give a PNG instead, which is far heavier.
      if (!text.startsWith('data:image/webp')) text = canvas.toDataURL('image/jpeg', quality)
      if (text.length <= PHOTO_ROOM) break
    }
    return text
  } finally { image.close() }
}

const PROBE = 'nestra-room'
/**
 * Whether the browser still has room for these photos next to all it already keeps, asked by writing something as long.
 * One that keeps nothing at all has no room to run out of: there the post lasts as long as the page, and the page says so.
 */
export function hasRoom(photos: string[], store: Pick<Storage, 'setItem' | 'removeItem'> | undefined = kept()): boolean {
  const writes = (length: number) => { try { store!.setItem(PROBE, 'x'.repeat(length)); return true } catch { return false } }
  if (!store || !writes(1)) return true
  const room = writes(photos.join('').length + 4000)
  try { store.removeItem(PROBE) } catch { /* it was never written */ }
  return room
}
function kept() { try { return localStorage } catch { return undefined } }

import blurDataMap from './blur-data.json'

export function blurFor(src?: string | null) {
  if (!src) return undefined
  try {
    const k = new URL(src, 'http://example.com').pathname
    return blurDataMap[k] ?? blurDataMap[decodeURIComponent(k)]
  } catch (e) {
    return blurDataMap[src] ?? blurDataMap[decodeURIComponent(src as string)]
  }
}

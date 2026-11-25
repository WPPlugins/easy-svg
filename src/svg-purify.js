import DOMPurify from 'dompurify'
import { paintStyle } from './panel/paint-style.js'

// The browser's second layer under the server's sanitiser, one rule for Free and Pro, so a draft previews the same in both.
// The svg profile keeps <style>, which restyles the whole admin page, and <image>/<feImage>, which fetch from any host.
// <a> too: a link in a preview navigates away and loses unsaved edits; its drawing stays (KEEP_CONTENT).
export const PURIFY_SVG = Object.freeze({
  USE_PROFILES: Object.freeze({ svg: true, svgFilters: true }),
  FORBID_TAGS: Object.freeze(['style', 'image', 'feImage', 'a']),
})

// A draft renders before the server sees it, so its style attributes get the server's paint-only rule here too.
DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
  if (data.attrName !== 'style') return
  data.attrValue = paintStyle(data.attrValue)
  if (!data.attrValue) data.keepAttr = false
})

// What was taken out comes with the result: DOMPurify.removed belongs to this copy, not to the bundle that asks.
export const purifySvg = (markup) => {
  try {
    const svg = DOMPurify.sanitize(String(markup || ''), { ...PURIFY_SVG, FORBID_TAGS: [...PURIFY_SVG.FORBID_TAGS] })
    return { svg, removed: [...(DOMPurify.removed || [])] }
  } catch {
    return { svg: '', removed: [] }
  }
}

export const sanitizeSvg = (markup) => purifySvg(markup).svg

import type { CSSProperties } from 'react'
import { BOX_AR, type Shoe } from '../data'

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

export const isDesktop = () =>
  window.matchMedia('(min-width:821px) and (min-aspect-ratio:1/1)').matches

export const unit = () =>
  isDesktop()
    ? Math.min(window.innerWidth / 1440, window.innerHeight / 900)
    : Math.min(window.innerWidth / 430, window.innerHeight / 860)

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const finePointer = () => window.matchMedia('(pointer: fine)').matches

/** --x / --y frame coordinates consumed by the .c / .tl / .tr / .bl / .br / .bc helpers */
export const pos = (x: number, y: number): CSSProperties =>
  ({ '--x': x, '--y': y } as CSSProperties)

export const vars = (values: Record<string, string | number>): CSSProperties =>
  values as CSSProperties

interface Fit {
  fit: CSSProperties
  img: CSSProperties
}

/**
 * Reproduces the original fitImg(shoe, width, boxAr):
 * the alpha bounding box exactly fills the fit element, and for the stage the
 * fit element is contained in one shared box (bottom aligned) so every sole
 * lands on the same line.
 */
export function fitImage(shoe: Shoe, mode: 'stage' | 'thumb'): Fit {
  const [x0, y0, x1, y1] = shoe.bbox
  const bw = x1 - x0
  const bh = y1 - y0
  const ar = shoe.ar ?? 1

  const img: CSSProperties = {
    position: 'absolute',
    maxWidth: 'none',
    width: `${100 / bw}%`,
    height: `${100 / bh}%`,
    left: `${(-x0 / bw) * 100}%`,
    top: `${(-y0 / bh) * 100}%`,
  }

  if (mode === 'thumb') {
    return {
      fit: { position: 'relative', width: '100%', paddingTop: `${100 / ar}%` },
      img,
    }
  }

  let w: number
  let h: number
  let l: number
  let t: number
  if (ar >= BOX_AR) {
    w = 100
    h = (BOX_AR / ar) * 100
    l = 0
    t = 100 - h
  } else {
    h = 100
    w = (ar / BOX_AR) * 100
    l = (100 - w) / 2
    t = 0
  }

  return {
    fit: { position: 'absolute', width: `${w}%`, height: `${h}%`, left: `${l}%`, top: `${t}%` },
    img,
  }
}

function measureWord(word: string): number {
  const span = document.createElement('span')
  span.style.cssText =
    'position:absolute;visibility:hidden;white-space:nowrap;font-family:SG,system-ui,sans-serif;font-weight:900;letter-spacing:-.05em;font-size:100px;line-height:1'
  span.textContent = word
  document.body.appendChild(span)
  const width = span.getBoundingClientRect().width
  span.remove()
  return width / 100
}

/** Width of a model name in em, including the 1.1em spacer between words. */
export function nameEm(name: string): number {
  const words = name.split(' ')
  let total = 0
  words.forEach((word, i) => {
    total += measureWord(word)
    if (i < words.length - 1) total += 1.1
  })
  return total
}

export const pad2 = (n: number) => String(n + 1).padStart(2, '0')

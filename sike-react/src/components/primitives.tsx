import type { CSSProperties, ReactNode } from 'react'
import type { Shoe } from '../data'
import { fitImage } from '../lib/helpers'

export function SymbolDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="hexS" viewBox="0 0 100 112">
        <path
          d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z"
          fill="#fff"
          stroke="var(--hexS)"
          strokeWidth="8"
          strokeLinejoin="round"
        />
      </symbol>
    </svg>
  )
}

interface HexagonProps {
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

export function Hexagon({ className = '', style, children }: HexagonProps) {
  return (
    <div className={`hex ${className}`} style={style}>
      <svg className="hx" aria-hidden="true">
        <use href="#hexS" />
      </svg>
      {children}
    </div>
  )
}

export function FitImage({ shoe, mode }: { shoe: Shoe; mode: 'stage' | 'thumb' }) {
  const { fit, img } = fitImage(shoe, mode)
  return (
    <div className="fit" style={fit}>
      <img alt="" decoding="async" src={shoe.url} style={img} />
    </div>
  )
}

export function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

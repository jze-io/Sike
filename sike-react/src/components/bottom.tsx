import type { HeroApi } from '../hooks/useHero'
import { pos } from '../lib/helpers'

export function Description() {
  return (
    <div className="desc bl px" data-d="6" style={pos(56, 750)}>
      Featherlight knit upper on a sculpted foam sole.
      <br />
      Built for long runs and everyday city miles.
    </div>
  )
}

export function ShippingBar({ hero }: { hero: HeroApi }) {
  return (
    <div className="ship bc px" data-d="6" style={pos(513, 836)}>
      <div className="cubeWrap">
        <svg className="cube" viewBox="0 0 100 112" aria-hidden="true">
          <path d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z" fill="#fff" />
          <g fill="var(--esp)" stroke="var(--gold)" strokeWidth="4" strokeLinejoin="round">
            <path d="M50 31 L73 44 L50 57 L27 44 Z" />
            <path d="M27 44 L27 67 L50 80 L50 57 Z" />
            <path d="M73 44 L73 67 L50 80 L50 57 Z" />
          </g>
        </svg>
        <span className="nub" />
      </div>

      <div className="bar">
        <div className="fill" style={{ width: hero.freeShip ? '100%' : '92.8%' }} />
        <div className="barText">
          $<span>{hero.subtotal}</span> / <span className="goal">$150</span>
        </div>
      </div>

      <svg
        className="truck"
        viewBox="0 0 28 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 5h13v12H2z" />
        <path d="M15 9h5l4 4v4h-9z" />
        <circle cx="7" cy="19" r="2.2" />
        <circle cx="20" cy="19" r="2.2" />
      </svg>
      <div className="shipText">{hero.freeShip ? 'you ship free' : 'free shipping'}</div>
    </div>
  )
}

export function Actions({ hero }: { hero: HeroApi }) {
  return (
    <div className="actions">
      <button
        className="act bl px"
        data-d="6"
        style={pos(56, 832)}
        onClick={hero.openSizes}
        aria-haspopup="dialog"
      >
        <span className="key">X</span>
        <span>Size guide</span>
      </button>

      <button
        className={`act bc px${hero.wished ? ' on' : ''}`}
        data-d="6"
        style={pos(1022, 832)}
        onClick={hero.toggleWishlist}
      >
        <span className="key">Y</span>
        <span>{hero.wished ? 'Wishlisted' : 'Wishlist'}</span>
      </button>

      <button
        className="act br px"
        data-d="6"
        style={pos(1388, 832)}
        onClick={hero.addToBag}
      >
        <span className="key" ref={hero.refs.addKey}>
          B
          <span
            className="badge"
            ref={hero.refs.badge}
            style={{ transform: hero.bagCount ? 'scale(1)' : 'scale(0)' }}
          >
            {hero.bagCount}
          </span>
        </span>
        <span>
          Add to bag <span className="price">$140</span>
        </span>
      </button>
    </div>
  )
}

const SIZES: [string, string, string, string][] = [
  ['36', '4', '3.5', '22.5'],
  ['37', '5', '4', '23'],
  ['38', '5.5', '4.5', '23.5'],
  ['39', '6.5', '5.5', '24.5'],
  ['40', '7', '6', '25'],
  ['41', '8', '7', '25.5'],
  ['42', '8.5', '7.5', '26.5'],
  ['43', '9.5', '8.5', '27'],
  ['44', '10', '9', '27.5'],
  ['45', '11', '10', '28'],
  ['46', '12', '11', '29'],
]

export function SizeGuideDialog({ hero }: { hero: HeroApi }) {
  return (
    <div
      className={`sizes${hero.sizesOpen ? ' open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sizesTitle"
      aria-hidden={!hero.sizesOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) hero.closeSizes()
      }}
    >
      <div className="sizesCard">
        <div className="sizesHead">
          <div>
            <div className="sizesTitle" id="sizesTitle">
              Size guide
            </div>
            <div className="sizesSub">AERO DRIFT · UNISEX RUNNING</div>
          </div>
          <button className="sizesClose" aria-label="Close size guide" onClick={hero.closeSizes}>
            X
          </button>
        </div>
        <table className="sizesTable">
          <thead>
            <tr>
              <th>EU</th>
              <th>US</th>
              <th>UK</th>
              <th>Foot (cm)</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sizesNote">Between sizes? Go half a size up for long runs.</div>
      </div>
    </div>
  )
}

export function Toast({ hero }: { hero: HeroApi }) {
  return (
    <div className={`toast${hero.toast ? ' show' : ''}`} role="status" aria-live="polite">
      {hero.toast ?? ''}
    </div>
  )
}

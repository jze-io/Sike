import { Fragment, forwardRef } from 'react'
import type { HeroApi } from '../hooks/useHero'
import { pos } from '../lib/helpers'
import { FitImage, Hexagon } from './primitives'

export function AccountBadge({ hero }: { hero: HeroApi }) {
  return (
    <div className="acct tl px" data-d="8" style={pos(55, 24)}>
      <Hexagon className="avatarHex">
        <div className="avatarHolder">
          <FitImage shoe={hero.shoe} mode="thumb" />
        </div>
      </Hexagon>
      <div className="points">
        Member points<strong>2,230</strong>
      </div>
      <div className="goldPill">GOLD</div>
    </div>
  )
}

function CloudIcon() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 18h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.5 4.25 4.25 0 0 0 6 18Z" />
    </svg>
  )
}

function KnitIcon() {
  const dots: [number, number][] = [
    [6, 5], [12, 5], [18, 5],
    [4, 11], [10, 11], [16, 11], [21, 11],
    [6, 17], [12, 17], [18, 17],
    [4, 22], [10, 22], [16, 22],
  ]
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {dots.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.35" />
      ))}
    </svg>
  )
}

function LeafIcon() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 4c-9 0-15 5-15 12 0 2 .5 3.5 1 4 5-9 10-10 10-10-4 3-7 7-8 11 7 0 12-6 12-17Z" />
      <path d="M4 22c1-3 2-5 4-7" />
    </svg>
  )
}

const FEATURES = [
  { title: 'Plushfoam sole', sub: 'CUSHION', icon: <CloudIcon /> },
  { title: 'Breathable knit', sub: 'UPPER', icon: <KnitIcon /> },
  { title: 'Recycled laces', sub: 'ECO', icon: <LeafIcon /> },
]

export function ProductPanel({ hero }: { hero: HeroApi }) {
  return (
    <div className="prod tr px" data-d="8" style={pos(1388, 26)}>
      <div className="sneakers">SIKE</div>
      <div className="prodRows">
        <div className="prodHead">
          <Hexagon className="numHex">
            <div className="hexContent">
              <span className="mask">
                <span ref={hero.refs.modelNum}>{hero.number}</span>
              </span>
            </div>
          </Hexagon>
          <div className="headInfo">
            <div className="mask">
              <span className="modelName" ref={hero.refs.modelName}>
                {hero.shoe.name}
              </span>
            </div>
            <div className="subline">
              RUNNING ·{' '}
              <span className="mask">
                <span ref={hero.refs.colorway}>{hero.shoe.color.toUpperCase()}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="features">
          {FEATURES.map((f) => (
            <div className="feature" key={f.title}>
              <Hexagon>{f.icon}</Hexagon>
              <div>
                <div className="featureTitle">{f.title}</div>
                <div className="featureSub">{f.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const GiantName = forwardRef<HTMLDivElement, { name: string }>(
  function GiantName({ name }, ref) {
    const words = name.split(' ')
    return (
      <div className="giant c px" ref={ref} data-d="14" style={pos(700, 372)}>
        {words.map((word, wi) => (
          <Fragment key={`${name}-${wi}`}>
            <span className="w">
              {[...word].map((ch, ci) => (
                <span className="ch" key={ci}>
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 && <span className="spacer" />}
          </Fragment>
        ))}
      </div>
    )
  },
)

import { BOX_AR, SHOES } from '../data'
import type { HeroApi } from '../hooks/useHero'
import { pos } from '../lib/helpers'
import { Chevron, FitImage } from './primitives'

export function ShoeStage({ hero }: { hero: HeroApi }) {
  return (
    <>
      <div className="shadow c" ref={hero.refs.shadow} style={pos(700, 556)} />
      <div
        className="shoeWrap c"
        ref={hero.refs.shoeWrap}
        style={{ ...pos(695, 362), aspectRatio: String(BOX_AR) }}
      >
        <div className="shoeFloat" ref={hero.refs.shoeFloat}>
          {SHOES.map((shoe, i) => (
            <div
              key={shoe.url}
              ref={(el) => {
                hero.refs.layers.current[i] = el
              }}
              className={`shoe${i === hero.index ? ' current' : ''}`}
              data-i={i}
            >
              <FitImage shoe={shoe} mode="stage" />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function Selector({ hero }: { hero: HeroApi }) {
  return (
    <div className="sel c px" data-d="5" style={pos(720, 604)}>
      <button
        className="arrow prev"
        aria-label="Previous colourway"
        onClick={() => {
          hero.stopAutoplay()
          hero.step(-1)
        }}
      >
        <Chevron />
      </button>

      <div className="rail" ref={hero.refs.rail}>
        <div className="track" ref={hero.refs.track}>
          <div className="pill" ref={hero.refs.pill}>
            <span className="glyph">
              <span className="glyphRing" />
            </span>
            <span className="pillLabel">Select</span>
          </div>

          {SHOES.map((shoe, i) => (
            <button
              key={shoe.url}
              ref={(el) => {
                hero.refs.thumbs.current[i] = el
              }}
              className={`thumb${i === hero.index ? ' sel' : ''}`}
              aria-label={`${shoe.color} ${shoe.name}`}
              onClick={() => {
                hero.stopAutoplay()
                hero.go(i, i > hero.index ? 1 : -1)
              }}
            >
              <span className="disc">
                <span className="thumbFit">
                  <FitImage shoe={shoe} mode="thumb" />
                </span>
              </span>
              {shoe.isNew && <span className="dot" />}
            </button>
          ))}
        </div>
      </div>

      <button
        className="arrow next"
        aria-label="Next colourway"
        onClick={() => {
          hero.stopAutoplay()
          hero.step(1)
        }}
      >
        <Chevron />
      </button>
    </div>
  )
}

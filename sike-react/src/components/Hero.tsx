import { useHero } from '../hooks/useHero'
import { Actions, Description, ShippingBar, SizeGuideDialog, Toast } from './bottom'
import { AccountBadge, GiantName, ProductPanel } from './panels'
import { SymbolDefs } from './primitives'
import { Selector, ShoeStage } from './stage'

export function Hero() {
  const hero = useHero()

  return (
    <>
      <SymbolDefs />
      <div
        className={`stage${hero.pre ? ' pre' : ''}`}
        ref={hero.refs.stage}
        onTouchStart={hero.onTouchStart}
        onTouchEnd={hero.onTouchEnd}
      >
        <AccountBadge hero={hero} />
        <ProductPanel hero={hero} />

        <div className="hero">
          <GiantName name={hero.shoe.name} ref={hero.refs.giant} />
          <ShoeStage hero={hero} />
        </div>

        <Selector hero={hero} />
        <Description />
        <ShippingBar hero={hero} />
        <Actions hero={hero} />
      </div>

      <SizeGuideDialog hero={hero} />
      <Toast hero={hero} />
    </>
  )
}

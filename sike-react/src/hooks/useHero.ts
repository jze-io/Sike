import { useEffect, useRef, useState } from 'react'
import { SHOES, THEMES, VARS } from '../data'
import {
  clamp,
  finePointer,
  isDesktop,
  nameEm,
  pad2,
  prefersReducedMotion,
  unit,
} from '../lib/helpers'

const SWITCH_OUT = 260
const SWITCH_TOTAL = 1220
const AUTOPLAY_MS = 4200

export function useHero() {
  const [index, setIndex] = useState(0)
  const [pre, setPre] = useState(true)
  const [sizesOpen, setSizesOpen] = useState(false)
  const [wished, setWished] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [bagCount, setBagCount] = useState(0)
  const [subtotal, setSubtotal] = useState(132)
  const [freeShip, setFreeShip] = useState(false)

  const shoe = SHOES[index]
  const theme = THEMES[shoe.theme]
  const reduced = useRef(prefersReducedMotion()).current

  const indexRef = useRef(0)
  const dirRef = useRef(1)
  const busyRef = useRef(false)
  const queuedRef = useRef<{ i: number; dir?: number } | null>(null)
  const introDoneRef = useRef(false)
  const autoplayTimer = useRef<number | null>(null)
  const autoplayStopped = useRef(false)
  const toastTimer = useRef<number | null>(null)
  const flyingRef = useRef(false)
  const subtotalRef = useRef(132)
  const pillX = useRef(0)

  const stageRef = useRef<HTMLDivElement>(null)
  const giantRef = useRef<HTMLDivElement>(null)
  const shoeWrapRef = useRef<HTMLDivElement>(null)
  const shoeFloatRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const addKeyRef = useRef<HTMLSpanElement>(null)
  const badgeRef = useRef<HTMLSpanElement>(null)
  const modelNumRef = useRef<HTMLSpanElement>(null)
  const modelNameRef = useRef<HTMLSpanElement>(null)
  const colorwayRef = useRef<HTMLSpanElement>(null)
  const layerRefs = useRef<(HTMLDivElement | null)[]>([])
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])

  const goRef = useRef<(i: number, dir?: number) => void>(() => {})
  const stepRef = useRef<(dir: number) => void>(() => {})
  const handlersRef = useRef({
    openSizes: () => {},
    closeSizes: () => {},
    toggleWishlist: () => {},
    addToBag: () => {},
    step: (_dir: number) => {},
  })

  /* ----------------------------- theme + title ----------------------------- */
  const firstTheme = useRef(true)

  useEffect(() => {
    const root = document.documentElement
    if (firstTheme.current) {
      root.classList.add('notr')
      firstTheme.current = false
      requestAnimationFrame(() =>
        requestAnimationFrame(() => root.classList.remove('notr')),
      )
    }
    VARS.forEach((key) => root.style.setProperty(`--${key}`, theme[key]))
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme.bgA)
  }, [theme])

  useEffect(() => {
    document.title = `${shoe.name} — Sneakers`
  }, [shoe.name])

  /* -------------------------------- gk scale ------------------------------- */
  useEffect(() => {
    const update = () => {
      const giant = giantRef.current
      if (!giant) return
      const ref = nameEm('Aero Drift')
      const current = nameEm(shoe.name)
      giant.style.setProperty('--gk', String(Math.min(1, ref / current)))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [shoe.name])

  /* ------------------------------ autoplay --------------------------------- */
  function stopAutoplay() {
    autoplayStopped.current = true
    if (autoplayTimer.current !== null) {
      window.clearInterval(autoplayTimer.current)
      autoplayTimer.current = null
    }
  }

  function startAutoplay() {
    if (reduced || autoplayStopped.current || autoplayTimer.current !== null) return
    autoplayTimer.current = window.setInterval(() => {
      goRef.current((indexRef.current + 1) % SHOES.length, 1)
    }, AUTOPLAY_MS)
  }

  /* --------------------------- select / rail / pill ------------------------ */
  function metrics() {
    const tw = thumbRefs.current[0]?.offsetWidth ?? 82
    const track = trackRef.current
    const rail = railRef.current
    const gap = track
      ? parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 22
      : 22
    const visible = rail ? parseFloat(getComputedStyle(rail).getPropertyValue('--visible')) || 7 : 7
    const view = tw * visible + gap * (visible - 1)
    const trackWidth = SHOES.length * tw + (SHOES.length - 1) * gap
    return { tw, gap, view, trackWidth }
  }

  function updateRail(i: number, animate: boolean) {
    const rail = railRef.current
    const track = trackRef.current
    if (!rail || !track) return
    const m = metrics()
    const centre = i * (m.tw + m.gap) + m.tw / 2
    const offset = clamp(centre - m.view / 2, 0, Math.max(0, m.trackWidth - m.view))
    if (!animate) track.style.transition = 'none'
    track.style.transform = `translateX(${-offset}px)`
    if (!animate) requestAnimationFrame(() => (track.style.transition = ''))
  }

  function updatePill(i: number, animate: boolean) {
    const pill = pillRef.current
    if (!pill) return
    const m = metrics()
    const centre = i * (m.tw + m.gap) + m.tw / 2
    const target = centre - m.tw / 2
    if (!animate || reduced) {
      pill.getAnimations().forEach((a) => a.cancel())
      pill.style.transform = `translateX(${target}px)`
      pillX.current = target
      return
    }
    let from = pillX.current
    const cs = getComputedStyle(pill).transform
    if (cs && cs !== 'none') {
      try {
        from = new DOMMatrixReadOnly(cs).m41
      } catch {
        /* ignore */
      }
    }
    pill.getAnimations().forEach((a) => a.cancel())
    pillX.current = target
    pill
      .animate(
        [{ transform: `translateX(${from}px)` }, { transform: `translateX(${target}px)` }],
        { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
      )
      .finished.then(() => {
        pill.style.transform = `translateX(${target}px)`
      })
      .catch(() => {})
  }

  /* ------------------------------- switching ------------------------------- */
  const outText = (el: HTMLElement | null) => {
    if (!el) return
    const cs = getComputedStyle(el)
    const from = cs.transform === 'none' ? 'translateY(0)' : cs.transform
    const opacity = cs.opacity
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(
      [
        { transform: from, opacity },
        { transform: 'translateY(-100%)', opacity: 0 },
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    )
  }

  const animateTextOut = () => {
    outText(modelNumRef.current)
    outText(modelNameRef.current)
    outText(colorwayRef.current)
  }

  const animateGiantOut = () => {
    const letters = giantRef.current?.querySelectorAll<HTMLElement>('.ch')
    letters?.forEach((ch, k) => {
      const cs = getComputedStyle(ch)
      const from = cs.transform === 'none' ? 'translateY(0)' : cs.transform
      ch.getAnimations().forEach((a) => a.cancel())
      ch.animate(
        [{ transform: from }, { transform: 'translateY(105%)' }],
        {
          duration: 320,
          delay: k * 16,
          easing: 'cubic-bezier(.5,0,.75,0)',
          fill: 'forwards',
        },
      )
    })
  }

  const animateShoeOut = (oldIndex: number, dir: number) => {
    const el = layerRefs.current[oldIndex]
    if (!el) return
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(
      [
        { transform: 'translateX(0) rotate(0deg)', opacity: 1 },
        { transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 },
      ],
      { duration: 380, easing: 'cubic-bezier(.45,0,.55,1)' },
    )
  }

  const animateShoeIn = () => {
    const el = layerRefs.current[indexRef.current]
    if (!el) return
    const dir = dirRef.current
    el.getAnimations().forEach((a) => a.cancel())
    const anim = el.animate(
      [
        { transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 },
        { transform: 'translateX(0) rotate(0deg)', opacity: 1 },
      ],
      {
        duration: 820,
        delay: 120,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'both',
      },
    )
    anim.finished.then(() => anim.cancel()).catch(() => {})
  }

  const animateTextIn = () => {
    ;[modelNumRef.current, modelNameRef.current, colorwayRef.current].forEach((el) => {
      if (!el) return
      el.getAnimations().forEach((a) => a.cancel())
      el.animate(
        [
          { transform: 'translateY(100%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
      )
    })
  }

  const animateGiantIn = () => {
    const letters = giantRef.current?.querySelectorAll<HTMLElement>('.ch')
    letters?.forEach((ch, k) => {
      ch.getAnimations().forEach((a) => a.cancel())
      ch.animate(
        [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
        {
          duration: 820,
          delay: k * 34,
          easing: 'cubic-bezier(.16,1,.3,1)',
          fill: 'both',
        },
      )
    })
  }

  const dipShadow = () => {
    if (reduced) return
    shadowRef.current?.animate(
      [{ opacity: 1 }, { opacity: 0.35, offset: 0.5 }, { opacity: 1 }],
      { duration: 1100, easing: 'ease-in-out' },
    )
  }

  function go(i: number, dirOverride?: number) {
    i = clamp(i, 0, SHOES.length - 1)
    if (busyRef.current) {
      queuedRef.current = { i, dir: dirOverride }
      return
    }
    const old = indexRef.current
    if (i === old) return
    const dir = dirOverride ?? (i > old ? 1 : -1)
    dirRef.current = dir

    if (reduced) {
      indexRef.current = i
      setIndex(i)
      return
    }

    busyRef.current = true
    animateShoeOut(old, dir)
    animateGiantOut()
    animateTextOut()

    window.setTimeout(() => {
      indexRef.current = i
      setIndex(i)
    }, SWITCH_OUT)

    window.setTimeout(() => {
      busyRef.current = false
      const queued = queuedRef.current
      queuedRef.current = null
      if (queued) goRef.current(queued.i, queued.dir)
    }, SWITCH_TOTAL)
  }

  function step(dir: number) {
    const next = clamp(indexRef.current + dir, 0, SHOES.length - 1)
    go(next, dir)
  }

  goRef.current = go
  stepRef.current = step

  /* ------------------------- render-driven animations ---------------------- */
  const firstIndex = useRef(true)

  useEffect(() => {
    if (firstIndex.current) {
      firstIndex.current = false
      requestAnimationFrame(() => {
        updateRail(0, false)
        updatePill(0, false)
      })
      return
    }
    if (reduced) {
      updateRail(index, false)
      updatePill(index, false)
      return
    }
    updateRail(index, true)
    updatePill(index, true)
    animateTextIn()
    animateGiantIn()
    animateShoeIn()
    dipShadow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  useEffect(() => {
    const onResize = () => {
      updateRail(indexRef.current, false)
      updatePill(indexRef.current, false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* --------------------------------- intro -------------------------------- */
  useEffect(() => {
    if (reduced) {
      introDoneRef.current = true
      setPre(false)
      return
    }
    let started = false
    const timers: number[] = []

    const fadeUp = (el: Element | null, delay: number, distU: number) => {
      if (!el) return null
      const d = distU * unit()
      return el.animate(
        [
          { opacity: 0, transform: `translateY(${d}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 800, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
      )
    }
    const popIn = (el: Element | null, delay: number) => {
      if (!el) return null
      return el.animate([{ scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1 }], {
        duration: 700,
        delay,
        easing: 'cubic-bezier(.34,1.56,.64,1)',
        fill: 'backwards',
      })
    }

    const start = () => {
      if (started) return
      started = true
      const stage = stageRef.current
      if (!stage) return
      const anims: (Animation | null)[] = []

      giantRef.current?.querySelectorAll<HTMLElement>('.ch').forEach((ch, k) => {
        anims.push(
          ch.animate(
            [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
            {
              duration: 1000,
              delay: 120 + k * 45,
              easing: 'cubic-bezier(.16,1,.3,1)',
              fill: 'backwards',
            },
          ),
        )
      })

      anims.push(
        shoeFloatRef.current?.animate(
          [
            { opacity: 0, transform: 'translateY(-14%) scale(.94) rotate(-4deg)' },
            { opacity: 1, transform: 'translateY(-7%) scale(.965) rotate(-2deg)', offset: 0.35 },
            { opacity: 1, transform: 'translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 },
            { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
          ],
          {
            duration: 1500,
            delay: 380,
            easing: 'cubic-bezier(.33,1,.68,1)',
            fill: 'backwards',
          },
        ) ?? null,
      )

      anims.push(
        shadowRef.current?.animate(
          [
            { opacity: 0, scale: '0.5 0.6' },
            { opacity: 1, scale: '1 1' },
          ],
          {
            duration: 1300,
            delay: 520,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'backwards',
          },
        ) ?? null,
      )

      anims.push(fadeUp(stage.querySelector('.acct'), 650, 14))
      anims.push(fadeUp(stage.querySelector('.sneakers'), 720, 14))
      const rows = [stage.querySelector('.prodHead'), ...stage.querySelectorAll('.feature')]
      rows.forEach((el, k) => anims.push(fadeUp(el, 800 + k * 90, 12)))
      anims.push(fadeUp(stage.querySelector('.desc'), 1000, 14))
      anims.push(fadeUp(stage.querySelector('.ship'), 1080, 14))
      stage.querySelectorAll('.act').forEach((el, k) => anims.push(fadeUp(el, 1120 + k * 70, 10)))

      const arrows = [...stage.querySelectorAll('.arrow')]
      const thumbs = [...stage.querySelectorAll('.thumb')]
      ;[...arrows, ...thumbs].forEach((el, k) => anims.push(popIn(el, 760 + k * 55)))

      anims.push(
        pillRef.current?.animate(
          [
            { clipPath: 'inset(60% 0 0 0 round 999px)' },
            { clipPath: 'inset(0 round 999px)' },
          ],
          {
            duration: 700,
            delay: 980,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'backwards',
          },
        ) ?? null,
      )

      const clean = anims.filter((a): a is Animation => Boolean(a))
      setPre(false)
      Promise.allSettled(clean.map((a) => a.finished)).then(() => {
        introDoneRef.current = true
        startAutoplay()
      })
      timers.push(
        window.setTimeout(() => {
          introDoneRef.current = true
          startAutoplay()
        }, 2600),
      )
    }

    const img = layerRefs.current[0]?.querySelector('img')
    const ready = Promise.allSettled([
      document.fonts ? document.fonts.load('900 100px SG') : Promise.resolve(),
      img && img.decode ? img.decode().catch(() => {}) : Promise.resolve(),
    ])
    ready.then(() => start()).catch(() => start())
    timers.push(window.setTimeout(start, 2500))
    timers.push(window.setTimeout(start, 4000))

    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  /* -------------------------------- wheel --------------------------------- */
  useEffect(() => {
    let hist: number[] = []
    let lastT = 0
    let lastMag = 0
    let wheelDir = 0
    let armed = true
    let lastStep = 0
    let queuedDir: number | null = null
    let queueTimer: number | null = null

    const requestStep = (dir: number) => {
      const now = performance.now()
      if (now - lastStep >= 1200) {
        lastStep = now
        stepRef.current(dir)
        return
      }
      queuedDir = dir
      if (queueTimer === null) {
        queueTimer = window.setTimeout(() => {
          queueTimer = null
          const d = queuedDir
          queuedDir = null
          if (d !== null) {
            lastStep = performance.now()
            stepRef.current(d)
          }
        }, 1200 - (now - lastStep))
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (!isDesktop()) return
      e.preventDefault()
      stopAutoplay()
      const now = performance.now()
      let dy = e.deltaY
      let dx = e.deltaX
      if (e.deltaMode === 1) {
        dy *= 33
        dx *= 33
      } else if (e.deltaMode === 2) {
        dy *= window.innerHeight
        dx *= window.innerHeight
      }
      const v = Math.abs(dy) >= Math.abs(dx) ? dy : dx
      const a = Math.abs(v)
      const dir = Math.sign(v) || 1

      if (now - lastT > 180 || dir !== wheelDir) {
        hist = []
        armed = true
      }
      if (lastMag > 0 && a < lastMag * 0.97) armed = true

      const prev = hist.slice(-4)
      const avg = prev.length ? prev.reduce((s, x) => s + x, 0) / prev.length : 0
      let did = false

      if (armed && (prev.length === 0 || a > avg * 1.35 + 2)) {
        requestStep(dir)
        armed = false
        did = true
      }
      if (!did && prev.length >= 2 && a >= avg * 0.98 && a >= 8 && now - lastStep >= 1200) {
        requestStep(dir)
      }

      hist.push(a)
      if (hist.length > 4) hist.shift()
      lastMag = a
      lastT = now
      wheelDir = dir
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ------------------------------- parallax ------------------------------- */
  useEffect(() => {
    if (reduced) return
    let raf = 0
    let tx = 0
    let ty = 0
    let mx = 0
    let my = 0
    const start = performance.now()

    const onMove = (e: PointerEvent) => {
      if (!isDesktop() || !finePointer()) return
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onLeave = () => {
      tx = 0
      ty = 0
    }

    const tick = (t: number) => {
      mx += (tx - mx) * 0.07
      my += (ty - my) * 0.07
      const u = unit()
      const stage = stageRef.current
      if (stage) {
        const px = stage.querySelectorAll<HTMLElement>('.px')
        if (isDesktop()) {
          px.forEach((el) => {
            const d = Number(el.dataset.d) || 0
            el.style.translate = `${-mx * d * u}px ${-my * d * 0.6 * u}px`
          })
        } else {
          px.forEach((el) => (el.style.translate = ''))
        }
      }
      if (introDoneRef.current) {
        const bob = Math.sin(((t - start) / 1000) * ((2 * Math.PI) / 4.2))
        const shoeFloat = shoeFloatRef.current
        if (shoeFloat) {
          shoeFloat.style.transform = isDesktop()
            ? `translate3d(${mx * 8 * u}px, ${bob * -7 * u}px, 0) rotateY(${mx * 9}deg) rotateX(${-my * 5}deg)`
            : `translate3d(0, ${bob * -7 * u}px, 0)`
        }
        if (shadowRef.current) shadowRef.current.style.scale = `${1 + bob * 0.05} 1`
      }
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [reduced])

  /* --------------------------- keyboard / swipe --------------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (e.key === 'ArrowLeft') {
        stopAutoplay()
        handlersRef.current.step(-1)
      } else if (e.key === 'ArrowRight') {
        stopAutoplay()
        handlersRef.current.step(1)
      } else if (k === 'b') {
        handlersRef.current.addToBag()
      } else if (k === 'x') {
        handlersRef.current.openSizes()
      } else if (k === 'y') {
        handlersRef.current.toggleWishlist()
      } else if (e.key === 'Escape') {
        handlersRef.current.closeSizes()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    touchStart.current = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stopAutoplay()
      step(Math.sign(dx))
    }
  }

  /* ------------------------------ bag / toast ----------------------------- */
  function countUp(from: number, to: number, duration = 900) {
    const t0 = performance.now()
    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      const e = 1 - Math.pow(1 - t, 3)
      setSubtotal(Math.round(from + (to - from) * e))
      if (t < 1) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function onBagLanded() {
    setBagCount((c) => c + 1)
    setFreeShip(true)
    const from = subtotalRef.current
    const to = Math.min(150, 132 + 140)
    subtotalRef.current = to
    countUp(from, to)
    addKeyRef.current?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.28,.8)', offset: 0.25 },
        { transform: 'scale(.9,1.1)', offset: 0.55 },
        { transform: 'scale(1)' },
      ],
      { duration: 520, easing: 'ease-out' },
    )
    requestAnimationFrame(() => {
      badgeRef.current?.animate(
        [
          { transform: 'scale(0)' },
          { transform: 'scale(1.35)', offset: 0.6 },
          { transform: 'scale(1)' },
        ],
        { duration: 480, easing: 'ease-out' },
      )
    })
  }

  function addToBag() {
    stopAutoplay()
    if (flyingRef.current) return
    if (reduced) {
      onBagLanded()
      return
    }
    const layer = layerRefs.current[indexRef.current]
    const fit = layer?.querySelector('.fit')
    const wrap = shoeWrapRef.current
    const key = addKeyRef.current
    if (!fit || !wrap || !key) return
    const shoeRect = wrap.getBoundingClientRect()
    const keyRect = key.getBoundingClientRect()
    const flyer = document.createElement('div')
    flyer.className = 'flyer'
    flyer.style.left = `${shoeRect.left}px`
    flyer.style.top = `${shoeRect.top}px`
    flyer.style.width = `${shoeRect.width}px`
    flyer.style.height = `${shoeRect.height}px`
    flyer.appendChild(fit.cloneNode(true))
    document.body.appendChild(flyer)

    const startX = shoeRect.left + shoeRect.width / 2
    const startY = shoeRect.top + shoeRect.height / 2
    const endX = keyRect.left + keyRect.width / 2
    const endY = keyRect.top + keyRect.height / 2
    const cx = (startX + endX) / 2 + (endX - startX) * 0.1
    const cy = Math.min(startY, endY) - 160

    const frames: Keyframe[] = []
    for (let k = 0; k <= 16; k++) {
      const t = k / 16
      const mt = 1 - t
      const x = mt * mt * startX + 2 * mt * t * cx + t * t * endX
      const y = mt * mt * startY + 2 * mt * t * cy + t * t * endY
      frames.push({
        offset: t,
        transform: `translate(${x - startX}px, ${y - startY}px) scale(${1 - 0.9 * t}) rotate(${-18 * t}deg)`,
        opacity: t > 0.92 ? 0 : 1,
      })
    }
    flyingRef.current = true
    const anim = flyer.animate(frames, {
      duration: 950,
      easing: 'cubic-bezier(.45,0,.35,1)',
      fill: 'forwards',
    })
    anim.finished
      .then(() => {
        flyer.remove()
        flyingRef.current = false
        onBagLanded()
      })
      .catch(() => {
        flyer.remove()
        flyingRef.current = false
      })
  }

  function showToast(message: string) {
    setToast(message)
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1800)
  }

  function toggleWishlist() {
    stopAutoplay()
    const next = !wished
    setWished(next)
    showToast(next ? 'Saved to wishlist' : 'Removed from wishlist')
  }

  function openSizes() {
    stopAutoplay()
    setSizesOpen(true)
  }

  function closeSizes() {
    setSizesOpen(false)
  }

  handlersRef.current = { openSizes, closeSizes, toggleWishlist, addToBag, step }

  useEffect(
    () => () => {
      if (autoplayTimer.current !== null) window.clearInterval(autoplayTimer.current)
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    },
    [],
  )

  return {
    index,
    shoe,
    theme,
    reduced,
    pre,
    sizesOpen,
    wished,
    toast,
    bagCount,
    subtotal,
    freeShip,
    refs: {
      stage: stageRef,
      giant: giantRef,
      shoeWrap: shoeWrapRef,
      shoeFloat: shoeFloatRef,
      shadow: shadowRef,
      rail: railRef,
      track: trackRef,
      pill: pillRef,
      addKey: addKeyRef,
      badge: badgeRef,
      modelNum: modelNumRef,
      modelName: modelNameRef,
      colorway: colorwayRef,
      layers: layerRefs,
      thumbs: thumbRefs,
    },
    go,
    step,
    openSizes,
    closeSizes,
    toggleWishlist,
    addToBag,
    stopAutoplay,
    onTouchStart,
    onTouchEnd,
    number: pad2(index),
    subline: `RUNNING · ${shoe.color.toUpperCase()}`,
  }
}

export type HeroApi = ReturnType<typeof useHero>

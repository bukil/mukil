import PortfolioImage from '../components/PortfolioImage'
import Head from 'next/head'
import { supportsDakshaEffects } from '../lib/mobile-graphics'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import localFont from 'next/font/local'
import { createLaxMotion } from '../components/daksha/lax-motion'
import DakshaPreview from '../components/daksha/DakshaPreview'
import { SCENE_ASSETS } from '../components/daksha/scene-assets.mjs'
import CaseStudy from '../components/daksha/CaseStudy'
import OrbitalTransition from '../components/daksha/OrbitalTransition'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'

import Lenis from 'lenis'
import RevealWords from '../components/daksha/RevealWords'
import {
  STORY_CHAPTERS,
  STORY_GROUPS
} from '../components/daksha/story-chapters'
import styles from '../styles/Daksha.module.css'
import { experienceProgressForScroll } from '../components/daksha/scroll-motion.mjs'

function CardPlaceholder() {
  return (
    <div className={styles.loadingCard} data-ready="false" aria-hidden="true">
      <div className={styles.loadingCardFallback} />
    </div>
  )
}

const HolospotCard = dynamic(
  () => import('../components/daksha/HolospotCard'),
  {
    ssr: false,
    loading: CardPlaceholder
  }
)

const ignoreCardReady = () => {}

const SpacecraftScene = dynamic(
  () => import('../components/daksha/SpacecraftScene'),
  { ssr: false }
)

const displayFont = localFont({
  src: [
    {
      path: '../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2',
      weight: '500'
    },
    {
      path: '../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-600-normal.woff2',
      weight: '600'
    }
  ],
  variable: '--daksha-display',
  display: 'swap'
})

const headlineFont = localFont({
  src: '../public/fonts/Cosmic-Regular.otf',
  weight: '800',
  variable: '--daksha-headline',
  display: 'swap'
})

function titleScrollPosition(section) {
  if (section.id === 'overview' || section.id === 'prototype') return
  const title = section.querySelector('h2')
  if (!title) return

  // Use layout coordinates so Lax's visual reveal cannot move the snap target.
  let top = 0
  for (let node = title; node; node = node.offsetParent) top += node.offsetTop
  const inset = gsap.utils.clamp(96, 176, window.innerHeight * 0.22)
  return Math.max(0, Math.round(top - inset))
}

export default function DakshaInOrbit() {
  const rootRef = useRef(null)
  const lenisRef = useRef(null)
  const assemblyInfoRef = useRef(null)
  const orbitalRef = useRef(null)
  const controllerRef = useRef(null)
  const previewControllerRef = useRef(null)
  const sceneState = useRef({
    chapter: 0,
    progress: 0,
    modeProgress: 0.03,
    interactive: false,
    reducedMotion: false
  })
  const progressRef = useRef(null)
  const [active, setActive] = useState(0)
  const [assembling, setAssembling] = useState(false)
  const [modelStatus, setModelStatus] = useState('loading')
  const [graphicsReady, setGraphicsReady] = useState(false)
  const [previewReady, setPreviewReady] = useState(false)
  const [previewLoaded, setPreviewLoaded] = useState(false)
  const [loaderGone, setLoaderGone] = useState(false)
  const [sceneProgress, setSceneProgress] = useState(0)
  const [mediaProgress, setMediaProgress] = useState(0)
  const sceneReady =
    modelStatus === 'ready' || (modelStatus === 'simple' && previewLoaded)
  const experienceReady = loaderGone || (sceneReady && mediaProgress === 1)
  const percent = experienceReady
    ? 100
    : Math.min(
        99,
        Math.floor((sceneReady ? 80 : sceneProgress * 0.8) + mediaProgress * 20)
      )
  const updateSceneProgress = useCallback(progress => {
    setSceneProgress(previous => Math.max(previous, progress))
  }, [])
  const [motionEnabled, setMotionEnabled] = useState(true)
  const storyController = useMemo(
    () => ({
      stateRef: sceneState,
      controllerRef: {
        current: {
          invalidate: () => {
            controllerRef.current?.invalidate()
            previewControllerRef.current?.invalidate()
          }
        }
      }
    }),
    []
  )

  useEffect(() => {
    if (supportsDakshaEffects()) setGraphicsReady(true)
    else setModelStatus('simple')
  }, [])

  useEffect(() => {
    const request = new AbortController()
    const images = [
      ...rootRef.current.querySelectorAll('[data-case-reveal] img')
    ]
    let remaining = images.length + 1
    const complete = () => {
      if (!request.signal.aborted)
        setMediaProgress(1 - --remaining / (images.length + 1))
    }
    for (const image of images) {
      if (image.complete) complete()
      else {
        const settled = () => {
          image.removeEventListener('load', settled)
          image.removeEventListener('error', settled)
          complete()
        }
        image.addEventListener('load', settled, { signal: request.signal })
        image.addEventListener('error', settled, { signal: request.signal })
      }
    }
    document.fonts.ready.then(complete)
    return () => request.abort()
  }, [])

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setMotionEnabled(!query.matches)
    change()
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (!experienceReady) return
    gsap.registerPlugin(ScrollTrigger)
    const state = sceneState.current
    state.reducedMotion = !motionEnabled
    state.scrollClock = motionEnabled
    const root = rootRef.current
    const sections = STORY_CHAPTERS.map(item =>
      root.querySelector(`#${item.id}`)
    )
    let points = []
    let titlePoints = []
    let lastGesture = -Infinity
    let alignedTitle
    let titleRadius = 112
    let lastActive = -1
    let alive = true
    let lastPosition = null
    let targetPosition = state.chapter
    const lenis = motionEnabled
      ? new Lenis({
          autoRaf: false,
          lerp: 0.085,
          wheelMultiplier: 0.58,
          smoothWheel: true,
          syncTouch: false,
          anchors: false,
          prevent: node => node.hasAttribute?.('data-lenis-prevent')
        })
      : null
    lenisRef.current = lenis
    root.dataset.scrollEngine = lenis ? 'lenis' : 'native-reduced'
    let textMotion
    if (motionEnabled)
      createLaxMotion(root, () => lenis.scroll)
        .then(motion => {
          if (!alive) motion.destroy()
          else {
            textMotion = motion
            root.dataset.textMotion = 'lax'
          }
        })
        .catch(() => {
          root.dataset.textMotion = 'static'
        })
    const trackGesture = ({ deltaX, deltaY, event }) => {
      if (
        event.ctrlKey ||
        event.defaultPrevented ||
        Math.abs(deltaY) <= Math.abs(deltaX) ||
        event.target?.closest?.('[data-lenis-prevent]')
      )
        return
      if (!lenis.isScrolling) {
        const current = titlePoints.find(
          point => Math.abs(lenis.scroll - point) < 3
        )
        if (current !== undefined) alignedTitle = current
      }
      lastGesture = performance.now()
    }
    lenis?.on('virtual-scroll', trackGesture)

    const alignTitle = scroll => {
      // Once aligned, leave that title freely until clearing its capture range.
      if (
        alignedTitle !== undefined &&
        Math.abs(scroll - alignedTitle) >= titleRadius
      )
        alignedTitle = undefined
      const sinceGesture = performance.now() - lastGesture
      if (lenis.userData.dakshaNavigation) lastGesture = -Infinity
      if (
        sinceGesture < 140 ||
        sinceGesture > 1800 ||
        lenis.userData.dakshaNavigation ||
        lenis.isTouching ||
        lenis.isScrolling === 'native' ||
        Math.abs(lenis.velocity) > 3 ||
        state.interactive
      )
        return
      let closest
      let distance = titleRadius
      for (const point of titlePoints) {
        if (point === alignedTitle) continue
        const gap = Math.abs(scroll - point)
        if (gap < distance) {
          closest = point
          distance = gap
        }
      }
      if (closest === undefined) return
      lastGesture = -Infinity
      alignedTitle = closest
      if (distance < 2) return
      lenis.scrollTo(closest, {
        duration: 0.44,
        lerp: 0,
        easing: gsap.parseEase('power2.out')
      })
    }
    const apply = value => {
      if (value === lastPosition) return
      lastPosition = value
      state.chapter = value
      state.progress = value / (sections.length - 1)
      const index = Math.min(sections.length - 1, Math.floor(value))
      const fraction = value - index
      state.interactive = STORY_CHAPTERS[index].id === 'prototype'
      if (state.interactive && state.modeScroll)
        state.modeProgress = Math.min(
          0.99999,
          experienceProgressForScroll(fraction)
        )
      if (progressRef.current)
        progressRef.current.style.transform = `scaleX(${state.progress})`
      const current = Math.min(sections.length - 1, Math.round(value))
      if (current !== lastActive) {
        lastActive = current
        setActive(current)
      }
      controllerRef.current?.invalidate()
      previewControllerRef.current?.invalidate()
    }
    const measure = () => {
      points = sections.map((section, index) =>
        index === 0
          ? 0
          : section.getBoundingClientRect().top +
            window.scrollY +
            Math.min(section.offsetHeight, window.innerHeight) * 0.12
      )
      titleRadius = gsap.utils.clamp(64, 112, window.innerHeight * 0.13)
      titlePoints = [...sections, root.querySelector('#project-notes')]
        .filter(Boolean)
        .map(titleScrollPosition)
        .filter(point => point !== undefined)
    }
    const update = y => {
      if (!points.length) measure()
      let index = 0
      while (index < points.length - 1 && y >= points[index + 1]) index++
      const next = Math.min(index + 1, points.length - 1)
      const fraction =
        next === index
          ? 0
          : gsap.utils.clamp(
              0,
              1,
              (y - points[index]) / Math.max(1, points[next] - points[index])
            )
      const nextPosition = index + fraction
      if (
        !state.modeScroll &&
        Math.abs(nextPosition - targetPosition) > 0.000001
      ) {
        state.modeScroll = true
        gsap.killTweensOf(state, 'modeProgress')
      }
      targetPosition = motionEnabled ? nextPosition : Math.round(nextPosition)
      apply(targetPosition)
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onRefresh: self => {
          measure()
          textMotion?.measure()
          update(lenis?.scroll ?? self.scroll())
        },
        onUpdate: lenis ? undefined : self => update(self.scroll())
      })
    }, root)
    // Lenis, text and the 3D view consume the same scroll position before paint.
    const advanceLenis = time => {
      if (document.hidden) return
      lenis.raf(time * 1000)
      update(lenis.scroll)
      textMotion?.update()
      controllerRef.current?.flush()
      previewControllerRef.current?.flush()
      alignTitle(lenis.scroll)
    }
    if (lenis) gsap.ticker.add(advanceLenis)
    controllerRef.current?.invalidate()
    previewControllerRef.current?.invalidate()
    return () => {
      alive = false
      gsap.ticker.remove(advanceLenis)
      state.scrollClock = false
      textMotion?.destroy()
      delete root.dataset.textMotion
      lenis?.off('virtual-scroll', trackGesture)
      lenis?.destroy()
      lenisRef.current = null
      delete root.dataset.scrollEngine
      ctx.revert()
    }
  }, [motionEnabled, experienceReady])

  const ready = useCallback(() => {
    setPreviewReady(false)
    setModelStatus('ready')
  }, [])
  const error = useCallback(() => {
    setAssembling(false)
    if (rootRef.current) rootRef.current.dataset.flight = 'false'
    setModelStatus('simple')
  }, [])
  const showPreview = useCallback(ready => {
    setPreviewReady(ready)
    setPreviewLoaded(true)
  }, [])
  const selectPart = useCallback(
    name => sceneState.current.onSelectPart?.(name),
    []
  )
  const navigate = (event, id) => {
    event.preventDefault()
    const target = document.getElementById(id)
    if (!target) return
    window.history.replaceState(null, '', `#${id}`)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(titleScrollPosition(target) ?? target, {
        userData: { dakshaNavigation: true },
        duration: 1.15,
        lerp: 0,
        easing: value => 1 - Math.pow(1 - value, 3),
        onComplete: () => target.focus({ preventScroll: true })
      })
    } else {
      target.scrollIntoView({ behavior: 'instant', block: 'start' })
      target.focus({ preventScroll: true })
    }
  }

  const sceneFrame = useCallback(frame => {
    orbitalRef.current?.update(frame)
    const info = assemblyInfoRef.current
    if (!info || frame.mode !== 2) return
    info.querySelector('[data-assembly-part]').textContent = frame.part
    info.querySelector('[data-assembly-percent]').textContent = `${Math.round(
      frame.assemblyProgress * 100
    )}%`
    info.style.setProperty('--assembly-progress', frame.assemblyProgress)
  }, [])

  const groupIndex = STORY_GROUPS.findIndex(group => active <= group.end)

  return (
    <div
      className={`${styles.page} ${styles.storyPage} ${displayFont.variable} ${headlineFont.variable}`}
      ref={rootRef}
      data-motion={motionEnabled ? 'full' : 'reduced'}
      data-assembly={assembling}
      data-graphics={modelStatus}
      data-loading={!experienceReady}
    >
      <Head>
        <title>Daksha in Orbit — Mukil Kumar</title>
        <meta
          name="description"
          content="Daksha in Orbit. An interactive story of satellite education, spatial design, and a VR learning platform by Mukil Kumar."
        />
        <meta name="theme-color" content="#02050b" />
        <meta property="og:title" content="Daksha in Orbit — Mukil Kumar" />
        <meta
          property="og:description"
          content="Explore the design of a VR platform for satellite education and outreach."
        />
        <link rel="canonical" href="https://mukil.vercel.app/daksha-in-orbit" />
        <link rel="icon" href="/favicon.ico" />
        {graphicsReady &&
          modelStatus === 'loading' &&
          [
            SCENE_ASSETS.satellite,
            SCENE_ASSETS.headset,
            SCENE_ASSETS.battery
          ].map(url => (
            <link
              key={url}
              rel="preload"
              href={url}
              as="fetch"
              crossOrigin="anonymous"
            />
          ))}

        <link
          rel="preload"
          href={SCENE_ASSETS.preview}
          as="fetch"
          crossOrigin="anonymous"
        />
      </Head>
      {!loaderGone && (
        <div
          className={styles.loadingScreen}
          data-exiting={experienceReady}
          onAnimationEnd={event => {
            if (
              experienceReady &&
              event.target === event.currentTarget &&
              !event.nativeEvent.pseudoElement
            )
              setLoaderGone(true)
          }}
        >
          {graphicsReady && modelStatus !== 'simple' ? (
            <HolospotCard onReady={ignoreCardReady} />
          ) : (
            <CardPlaceholder />
          )}
          <span
            className={styles.loadingPercentage}
            role="progressbar"
            aria-label="Loading Daksha"
            aria-valuenow={percent}
          >
            {percent}%
          </span>
        </div>
      )}
      <a className={styles.skipLink} href="#overview">
        Skip to project
      </a>
      <div className={styles.globalStage}>
        {modelStatus !== 'ready' && !previewReady && (
          <div className={styles.poster}>
            <PortfolioImage
              src="/models/daksha-poster.webp"
              alt="Daksha spacecraft"
              width="1000"
              height="1000"
              fetchPriority="high"
            />
          </div>
        )}
        {modelStatus !== 'ready' && (
          <DakshaPreview
            stateRef={sceneState}
            controllerRef={previewControllerRef}
            onReady={showPreview}
          />
        )}
        {graphicsReady && modelStatus !== 'simple' && (
          <SpacecraftScene
            variant="story"
            stateRef={sceneState}
            controllerRef={controllerRef}
            onReady={ready}
            onProgress={updateSceneProgress}
            onError={error}
            onSelectPart={selectPart}
            onAssemblyChange={setAssembling}
            onFrame={sceneFrame}
          />
        )}
      </div>
      <div className={styles.readingProgress} aria-hidden="true">
        <div ref={progressRef} />
      </div>

      <div
        ref={assemblyInfoRef}
        className={styles.assemblyCue}
        aria-hidden={!assembling}
      >
        <div className={styles.assemblyCaption}>
          <strong data-assembly-part>Spacecraft bus</strong>
          <span data-assembly-percent>0%</span>
        </div>
        <div className={styles.assemblyTrack}>
          <i />
        </div>
      </div>
      <OrbitalTransition
        controllerRef={orbitalRef}
        enabled={modelStatus === 'ready' && motionEnabled}
      />
      <main
        className={styles.storyContent}
        inert={assembling ? true : undefined}
      >
        <section
          id="overview"
          className={`${styles.chapter} ${styles.hero}`}
          tabIndex={-1}
          aria-labelledby="hero-heading"
        >
          <div className={styles.storyCopy} data-story-copy>
            <h1 id="hero-heading">
              <RevealWords text="Daksha" />
              <br />
              <span>
                <RevealWords text="in Orbit" />
              </span>
            </h1>
            <p>A VR platform for satellite education and outreach</p>
            <a
              href={modelStatus === 'ready' ? '#headset' : '#spacecraft'}
              className={styles.textLink}
              onClick={event =>
                navigate(
                  event,
                  modelStatus === 'ready' ? 'headset' : 'spacecraft'
                )
              }
            >
              Explore the mission <span>↓</span>
            </a>
          </div>
        </section>
        <section
          id="headset"
          className={styles.headsetChapter}
          tabIndex={-1}
          aria-label={
            modelStatus === 'ready'
              ? 'Enter Daksha through the VR headset. Scroll to rotate the headset and move through one lens.'
              : 'Continue toward the orbital flight.'
          }
        />
        <section
          id="flight"
          className={styles.flightChapter}
          tabIndex={-1}
          aria-label="Orbital flight. Scroll to stretch the starlight, slow the satellite, and continue the mission."
        />
        <section
          id="spacecraft"
          className={`${styles.chapter} ${styles.copyRight}`}
          tabIndex={-1}
          aria-labelledby="spacecraft-heading"
        >
          <div className={styles.storyCopy} data-story-copy>
            <span className={styles.eyebrow}>01 / THE OPPORTUNITY</span>
            <h2 id="spacecraft-heading">
              <RevealWords text="A complex instrument." />
              <br />
              <span>
                <RevealWords text="A clearer way in." />
              </span>
            </h2>
            <p>
              Bring the mission and its subsystems into a shared virtual
              environment.
            </p>
          </div>
        </section>
        <section
          id="inside"
          className={styles.chapter}
          tabIndex={-1}
          aria-labelledby="inside-heading"
        >
          <div className={styles.storyCopy} data-story-copy>
            <span className={styles.eyebrow}>02 / BENEATH THE SURFACE</span>
            <h2 id="inside-heading">
              <RevealWords text="Every part." />
              <br />
              <span>
                <RevealWords text="In context." />
              </span>
            </h2>
            <p>
              Separate the layers. See how each component belongs to the whole.
            </p>
            <div
              className={styles.systemsLegend}
              aria-label="Spacecraft subsystems"
            >
              <span data-breakdown-label>01 / Structure</span>
              <span data-breakdown-label>02 / Detectors</span>
              <span data-breakdown-label>03 / Battery packs</span>
            </div>
            <a
              href="#assets"
              className={styles.textLink}
              onClick={event => navigate(event, 'assets')}
            >
              The model studies ↗
            </a>
          </div>
        </section>
        <section
          id="experience"
          className={`${styles.chapter} ${styles.copyRight}`}
          tabIndex={-1}
          aria-labelledby="experience-heading"
        >
          <div className={styles.storyCopy} data-story-copy>
            <span className={styles.eyebrow}>03 / THE LEARNING EXPERIENCE</span>
            <h2 id="experience-heading">
              <RevealWords text="Explore." />
              <br />
              <RevealWords text="Inspect." />
              <br />
              <span>
                <RevealWords text="Assemble." />
              </span>
            </h2>
            <p>
              Four modes connect the satellite, its structure, and the people
              behind it.
            </p>
            <a
              href="#project-notes"
              className={styles.textLink}
              onClick={event => navigate(event, 'project-notes')}
            >
              Follow the design process ↓
            </a>
          </div>
        </section>
        <CaseStudy
          motionEnabled={motionEnabled}
          navigate={navigate}
          storyController={storyController}
          sceneStatus={modelStatus}
        />
      </main>
      <nav className={styles.storyRail} aria-label="Project story">
        {STORY_GROUPS.map((group, index) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            onClick={event => navigate(event, group.id)}
            aria-current={groupIndex === index ? 'step' : undefined}
            data-complete={groupIndex > index ? 'true' : undefined}
          >
            <span>0{index + 1}</span>
            {group.label}
            <i />
          </a>
        ))}
      </nav>
      <footer className={styles.footer}>
        <Link href="/">Back to portfolio ↗</Link>
        <span>MUKIL KUMAR © 2026</span>
        <Link href="/contact">Get in touch ↗</Link>
      </footer>
    </div>
  )
}

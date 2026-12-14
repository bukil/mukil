import Head from 'next/head'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { useRouter } from 'next/router'
import AppleDesignGallery from '../components/AppleDesignGallery'
import AppleSymbolPanel, { animateAppleSymbols, animateVerticalSymbolWires } from '../components/AppleSymbolPanel'
import FlutedShader from '../components/FlutedShader'
import { appleScreens } from '../lib/apple-project-media.mjs'
import styles from '../styles/AppleProject.module.css'

const ApplePasswordModal = dynamic(() => import('../components/ApplePasswordModal'))

// To replace a chapter screenshot with a clip, add video: '/path/to/clip.mp4'.
const preview = {
  structure: { screen: 'hig-library', alt: 'Accessibility APIs in the design guidelines library' },
  knowledge: { screen: 'hig-assistant', alt: 'The AI assistant alongside Apple design guidelines' },
  interaction: { screen: 'hig-preview', alt: 'An AI conversation alongside a generated interface preview' }
}

const chapters = [
  {
    id: 'context',
    title: 'Design context',
    topics: ['Working with the guidelines', 'Questions designers bring']
  },
  {
    id: 'structure',
    title: 'The design system',
    topics: ['App structure', 'Foundations', 'Component library']
  },
  {
    id: 'knowledge',
    title: 'An AI guide to Apple HIG',
    topics: ['Knowledge base', 'Retrieval', 'Answer design']
  },
  {
    id: 'interaction',
    title: 'Interaction and evaluation',
    topics: ['Asking a question', 'Exploring an answer', 'Answer quality']
  }
]

const projectTags = ['UI/UX', 'AI', 'Guardrails', 'Design System', 'Generative Design']

const topicAnchors = {
  Foundations: 'foundations',
  'Component library': 'components',
  Retrieval: 'retrieval',
  'Answer design': 'generation',
  'Answer quality': 'evaluation'
}

const isUnlocked = () => localStorage.getItem('apple_project_unlocked') === 'rollno43'

/* eslint-disable @next/next/no-img-element */
function LaptopMockup({ screen, alt, video, caption }) {
  const variants = appleScreens[screen]
  const [, fallback, width, height] = variants[1]
  const sizes = '(max-width: 760px) 82vw, (max-width: 1370px) 42vw, 530px'
  const srcSet = format => variants.map(variant => `${variant[format]} ${variant[2]}w`).join(', ')

  return (
    <figure className={styles.artwork}>
      <div className={styles.artworkGrid} aria-hidden="true" />
      <div className={styles.laptop}>
        <div className={styles.display}>
          {video ? (
            <video
              src={video}
              aria-label={alt}
              poster={fallback}
              controls
              playsInline
              preload="none"
            />
          ) : (
            <picture>
              <source type="image/jxl" sizes={sizes} srcSet={srcSet(0)} />
              <img
                src={fallback}
                srcSet={srcSet(1)}
                sizes={sizes}
                width={width}
                height={height}
                alt={alt}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
              />
            </picture>
          )}
        </div>
        <div className={styles.laptopBase} aria-hidden="true" />
      </div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  )
}

function GuardrailVideo() {
  const ref = useRef(null)
  const [nearViewport, setNearViewport] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true)
        observer.disconnect()
      }
    }, { rootMargin: '600px 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      className={styles.guardrailVideo}
      src={nearViewport ? '/videos/apple-project/guardrail-loop.mp4' : undefined}
      poster={nearViewport ? '/images/apple-project/guardrail-loop-poster.webp' : undefined}
      aria-label="Guardrail design system demonstration"
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      width={1440}
      height={810}
    />
  )
}

function Project() {
  const stageRef = useRef(null)
  const statementRef = useRef(null)
  const projectTypeRef = useRef(null)
  const guidelinePanelRef = useRef(null)
  const guidelineRedrawRef = useRef(null)
  const symbolPanelRef = useRef(null)
  const symbolRedrawRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const stage = stageRef.current
    const media = gsap.matchMedia()
    media.add({
      desktop: '(min-width: 781px)',
      motion: '(prefers-reduced-motion: no-preference)',
      shortTouch: '(max-height: 499px) and (hover: none)'
    }, ({ conditions }) => {
      if (!conditions.motion) return
      const panels = [
        [guidelinePanelRef.current, guidelineRedrawRef, '+=710%'],
        [symbolPanelRef.current, symbolRedrawRef, '+=900%']
      ]
      if (!conditions.desktop || conditions.shortTouch) {
        const cleanups = panels.map(([panel, redraw]) => animateVerticalSymbolWires(panel, () => redraw.current?.()))
        return () => cleanups.forEach(cleanup => cleanup())
      }

      stage.dataset.pinnedIntro = ''
      const statement = statementRef.current
      const projectType = projectTypeRef.current
      gsap.set([statement, projectType], { xPercent: 100 })
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=480%',
          pin: true,
          scrub: true
        }
      })
        .to(statement, { xPercent: 0, duration: 0.77 }, 0.03)
        .to(projectType, { xPercent: 0, duration: 0.77 }, 1.03)
        .to(projectType, { xPercent: 0, duration: 0.2 })

      const scenes = panels.map(([panel, redraw, end]) => {
        const scene = animateAppleSymbols(panel, () => redraw.current?.())
        ScrollTrigger.create({
          trigger: panel,
          animation: scene.timeline,
          start: 'top top',
          end,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true
        })
        return scene
      })

      return () => {
        delete stage.dataset.pinnedIntro
        scenes.forEach(scene => scene.cleanup())
      }
    })

    const target = window.location.hash.slice(1)
    if (target) document.getElementById(target)?.scrollIntoView()
    return () => media.revert()
  }, [])

  return (
    <main className={styles.page} id="overview">
      <div ref={stageRef} className={styles.introStage}>
        <header className={styles.heroPanel} data-shader-interaction>
          <div className={styles.heroGlass} aria-hidden="true">
            <FlutedShader landing />
          </div>
          <div className={styles.container}>
            <h1>Apple design system</h1>
          </div>
        </header>

        <section ref={statementRef} className={styles.statement} aria-labelledby="apple-statement">
          <div className={styles.statementContent}>
            <h2 id="apple-statement">A new way to think about design.</h2>
            <div className={styles.statementDetails}>
              <p>Apple’s Human Interface Guidelines explain how to design for its platforms. This project explores what happens when those guidelines become part of the design tool itself.</p>
              <p>Designers can browse a component library, ask an AI guide about a design decision, and explore generated interface previews. The guidelines give them a way to check those suggestions and decide what to keep.</p>
              <a href="#design-gallery">Try the design gallery <span aria-hidden="true">↘</span></a>
            </div>
          </div>
          <div className={styles.statementArtwork} aria-hidden="true" />
        </section>

        <section ref={projectTypeRef} className={styles.projectType} aria-labelledby="apple-project-type">
          <div className={styles.projectTypeContent}>
            <h2 id="apple-project-type">Project type</h2>
            <ul className={styles.projectTags}>
              {projectTags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
          <div className={styles.projectPortrait}>
            <picture>
              <source type="image/jxl" srcSet="/images/apple-project/mukil-portrait.jxl" />
              <img src="/images/apple-project/mukil-portrait.webp" alt="Portrait of Mukil Kumar" width={1440} height={1385} decoding="async" />
            </picture>
            <span className={styles.portraitRole}>DESIGN AND DEVELOPMENT</span>
          </div>
        </section>
      </div>

      <AppleSymbolPanel ref={guidelinePanelRef} redrawRef={guidelineRedrawRef} wireframe />
      <AppleSymbolPanel ref={symbolPanelRef} redrawRef={symbolRedrawRef} />
      <GuardrailVideo />

      <div className={styles.container}>
        <div className={styles.workHeading}>
          <h2 id="apple-case-study">The case study</h2>
          <nav className={styles.chapters} aria-label="Project chapters">
            {chapters.map(({ id, title }) => (
              <a key={id} href={'#' + id}>{title}<span aria-hidden="true">↘</span></a>
            ))}
          </nav>
        </div>

        <div className={styles.story} aria-labelledby="apple-case-study">
          {chapters.map(({ id, title, topics, body, video, caption }) => (
            <section className={styles.section} key={id} id={id} aria-labelledby={id + '-heading'}>
              <h3 id={id + '-heading'}>{title}</h3>
              <div className={styles.sectionBody}>
                {preview[id] && <LaptopMockup {...preview[id]} video={video} caption={caption} />}
                <ul className={styles.topics}>
                  {topics.map(topic => <li key={topic} id={topicAnchors[topic]}>{topic}</li>)}
                </ul>
                {body?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>

      </div>

      <AppleDesignGallery />

      <section className={styles.projectEnd} aria-labelledby="apple-project-end">
        <h2 id="apple-project-end">More selected work</h2>
        <Link href="/#selected-projects">Explore projects <span aria-hidden="true">↗</span></Link>
      </section>
      <footer className={`${styles.container} ${styles.footer}`}>
        <Link href="/#selected-projects">← All projects</Link>
        <a href="#overview">Back to top ↑</a>
      </footer>
    </main>
  )
}

export default function AppleProject() {
  const router = useRouter()
  const [unlocked, setUnlocked] = useState(null)
  useEffect(() => { setUnlocked(isUnlocked()) }, [])

  return (
    <>
      <Head><title>Apple design system | Mukil Kumar</title></Head>
      {unlocked ? <Project /> : <div className={styles.locked} aria-hidden="true" />}
      {unlocked === false && <ApplePasswordModal isOpen onClose={() => {
        if (isUnlocked()) setUnlocked(true)
        else router.push('/')
      }} />}
    </>
  )
}

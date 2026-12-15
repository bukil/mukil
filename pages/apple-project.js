import Head from 'next/head'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SiAcm, SiAmazon, SiAmazonaws, SiApple, SiAtlassian, SiFigma, SiIbm, SiMicrosoft } from 'react-icons/si'
import { useRouter } from 'next/router'
import AppleDesignGallery from '../components/AppleDesignGallery'
import AppleSymbolPanel, { animateAppleSymbols, animateVerticalSymbolWires } from '../components/AppleSymbolPanel'
import FlutedShader from '../components/FlutedShader'
import { appleCatalog, atlassianCatalog, carbonCatalog, cloudscapeCatalog, fluentCatalog } from '../lib/apple-audit-catalogs'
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
// Regular Glass with a faint rim highlight.
const regularGlassPreset = {
  cornerRadius: 40,
  blurAmount: 0,
  edgeHighlight: 0.015,
  fresnel: 0
}

function CurrentWorkflow() {
  const panelRef = useRef(null)
  const backdropRef = useRef(null)

  useEffect(() => {
    const panel = panelRef.current
    const root = backdropRef.current
    const source = panel.querySelector('[data-workflow-shader] canvas')
    const sample = root.querySelector('canvas')
    const sampleContext = sample.getContext('2d')
    const video = document.createElement('video')
    const bubbles = Array.from(panel.querySelectorAll('[data-flow-bubble]'))
    const glassElements = Array.from(root.querySelectorAll('[data-workflow-lens]'))
    let glass
    let disposed = false
    let started = false
    let stream
    let frame

    const measure = () => {
      const origin = root.getBoundingClientRect()
      const bounds = bubbles.map(bubble => bubble.getBoundingClientRect())
      bounds.forEach(({ left, top, width, height }, index) => {
        Object.assign(glassElements[index].style, {
          left: `${left - origin.left}px`,
          top: `${top - origin.top}px`,
          width: `${width}px`,
          height: `${height}px`
        })
      })
      glass?.markChanged()
    }

    const stopCapture = () => {
      if (frame !== undefined) video.cancelVideoFrameCallback(frame)
      frame = undefined
      video.pause()
      video.srcObject = null
      stream?.getTracks().forEach(track => track.stop())
      stream = undefined
    }

    const captureFrame = () => {
      if (video.videoWidth && video.videoHeight) {
        if (sample.width !== video.videoWidth) sample.width = video.videoWidth
        if (sample.height !== video.videoHeight) sample.height = video.videoHeight
        sampleContext.drawImage(video, 0, 0)
        glass?.markChanged(sample)
      }
      frame = video.requestVideoFrameCallback(captureFrame)
    }

    const startCapture = () => {
      if (stream || !sampleContext || !source.captureStream || !video.requestVideoFrameCallback) return
      // Capture presented frames instead of reading the transient WebGPU drawing buffer.
      if (source.style.opacity !== '1') return
      try {
        stream = source.captureStream()
        video.muted = true
        video.playsInline = true
        video.srcObject = stream
        frame = video.requestVideoFrameCallback(captureFrame)
        const activeStream = stream
        video.play().catch(() => {
          if (stream === activeStream) stopCapture()
        })
      } catch {
        stopCapture()
      }
    }

    let visible = false
    const shaderReady = new MutationObserver(() => {
      if (visible && source.style.opacity === '1') startCapture()
      else {
        stopCapture()
        sampleContext?.clearRect(0, 0, sample.width, sample.height)
        glass?.markChanged(sample)
      }
    })
    shaderReady.observe(source, { attributes: true, attributeFilter: ['style'] })

    const resize = new ResizeObserver(measure)
    resize.observe(panel)
    bubbles.forEach(bubble => resize.observe(bubble))

    const visibility = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        stopCapture()
        return
      }
      startCapture()
      if (started) return
      started = true
      try {
        const { LiquidGlass } = await import('../lib/vendor/liquidglass.mjs')
        if (disposed) return
        measure()
        const instance = await LiquidGlass.init({ root, glassElements, defaults: regularGlassPreset })
        if (disposed) {
          instance.destroy()
          return
        }
        glass = instance
        panel.dataset.workflowGlass = ''
      } catch {
        // Keep the CSS bubbles when the renderer is unavailable.
      }
    })
    visibility.observe(panel)

    return () => {
      disposed = true
      visibility.disconnect()
      resize.disconnect()
      shaderReady.disconnect()
      stopCapture()
      delete panel.dataset.workflowGlass
      glass?.destroy()
    }
  }, [])

  return (
    <section className={styles.currentFlow} ref={panelRef} aria-labelledby="apple-current-flow">
      <div className={styles.flowBackdrop} data-workflow-shader aria-hidden="true">
        <FlutedShader workflow />
      </div>
      <div ref={backdropRef} className={styles.flowBackdrop} aria-hidden="true">
        <div className={styles.flowBase} />
        <canvas className={styles.flowSample} />
        {currentFlow.map(([stage]) => <div className={styles.flowLens} data-workflow-lens key={stage} />)}
      </div>
      <div className={styles.container}>
        <header>
          <h2 id="apple-current-flow">Current workflow</h2>
          <p>Task analysis of selecting, applying, and checking a design system component.</p>
        </header>
        <ol className={styles.flowSteps}>
          {currentFlow.map(([stage, actions], index) => {
            const stageNumber = String(index + 1).padStart(2, '0')
            return (
              <li className={styles.flowStage} key={stage}>
                <div className={styles.flowBubble} data-flow-bubble>
                  <span>Stage {stageNumber}</span>
                  <h3>{stage}</h3>
                </div>
                <ol className={styles.flowActions}>
                  {actions.map((action, actionIndex) => (
                    <li key={action}>
                      <span aria-hidden="true">{stageNumber}.{String(actionIndex + 1).padStart(2, '0')}</span>
                      {action}
                    </li>
                  ))}
                </ol>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

const currentFlow = [
  ['Access', ['Open the design system', 'Select the relevant platform', 'Access documentation and resources']],
  ['Discover', ['Identify search terms', 'Search or browse component categories', 'Locate relevant components and patterns', 'Open the relevant documentation']],
  ['Interpret', ['Read usage guidelines', 'Understand component anatomy', 'Review interaction behavior', 'Check accessibility guidance', 'Identify constraints and limitations']],
  ['Evaluate', ['Compare relevant components', 'Explore variants and states', 'Assess fit against the requirement', 'Select a component']],
  ['Retrieve', ['Open the design library', 'Locate the selected component', 'Insert it into the design', 'Retrieve relevant design tokens']],
  ['Adapt', ['Configure component properties', 'Apply the appropriate variants and states', 'Apply design tokens', 'Adapt the component to the design context']],
  ['Validate', ['Cross-check usage guidelines', 'Verify visual and behavioral consistency', 'Check accessibility requirements', 'Resolve deviations from the system']]
]

const auditSystems = [
  { name: 'Apple HIG', logo: SiApple, categories: appleCatalog, scope: 'Unique topics in the HIG Components indexes. Other HIG sections and individual variants are outside this count.', source: 'https://developer.apple.com/design/human-interface-guidelines/components' },
  { name: 'IBM Carbon', label: 'Carbon', logo: SiIbm, entries: carbonCatalog, scope: 'Core component index. Foundations, patterns, and extended libraries are outside this count.', source: 'https://www.carbondesignsystem.com/components/overview' },
  { name: 'Fluent 2', logo: SiMicrosoft, entries: fluentCatalog, scope: 'Web React component index. Other platform catalogs are outside this count.', source: 'https://fluent2.microsoft.design/components/web/react' },
  { name: 'Atlassian', logo: SiAtlassian, categories: atlassianCatalog, scope: 'Includes primitives. The repeated Dropdown menu entry, category overview, separate libraries, tooling, and deprecated section are outside this count.', source: 'https://atlassian.design/components' },
  { name: 'Cloudscape', logo: SiAmazonaws, categories: cloudscapeCatalog, scope: '87 standalone entries and 23 grouped entries. Alphabetical ranges organize the standalone entries. Group overviews, legacy charts, and the atomic table examples page are outside this count.', source: 'https://cloudscape.design/components/' }
].map(system => ({
  ...system,
  count: system.entries?.length ?? system.categories.reduce((total, [, entries]) => total + entries.length, 0)
}))

const documented = auditSystems.map(() => 'Documented')
const notRecorded = '—'
const auditCapabilities = [
  ['Documentation search', ...documented],
  ['Component guidance', ...documented],
  ['Accessibility guidance', ...documented],
  ['Separate design assets', ...documented],
  ['Separate code resources', ...documented],
  ['AI-accessible system knowledge', notRecorded, 'Via tools', notRecorded, 'Via tools', 'Via tools'],
  ['AI-assisted UI generation', 'Via tools', 'Via tools', notRecorded, 'Via tools', 'Via tools'],
  ['Design-time validation', notRecorded, 'Via tools', notRecorded, notRecorded, notRecorded],
  ['Unified discovery-to-validation workflow', ...auditSystems.map(() => notRecorded)]
]
function AuditTable({ label, headers, rows }) {
  return (
    <div className={styles.auditTableFrame} role="region" aria-label={label} tabIndex={0}>
      <table className={styles.auditTable} aria-label={label}>
        <thead>
          <tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((cell, index) => <td key={headers[index + 1]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AuditCatalogEntry({ name, count, logo: Logo, categories, entries, scope, open, setOpen }) {
  const previewId = useId()
  const triggerRef = useRef(null)
  const label = (
    <>
      <strong>{count}</strong>
      <span className={styles.auditCatalogLabel}>
        <span className={styles.auditLogo} aria-hidden="true"><Logo focusable="false" /></span>
        {name}
      </span>
    </>
  )

  return (
    <li
      onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true) }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setOpen(false) }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          triggerRef.current.focus()
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.auditCatalogTrigger}
        aria-expanded={open}
        aria-controls={previewId}
        onClick={event => setOpen(current => event.detail && event.nativeEvent.pointerType === 'mouse' ? true : !current)}
      >
        {label}
      </button>
      <div
        id={previewId}
        className={styles.auditCatalogPreview}
        data-open={open}
        role="region"
        aria-label={`${name} component catalog`}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
      >
        <h4 className={styles.auditCatalogTitle}>{name} component catalog</h4>
        <p>{count} catalog entries · {categories ? `${categories.length} groups` : 'Alphabetical index'}</p>
        {entries ? (
          <ol className={styles.auditCatalogFlat}>
            {entries.map((entry, index) => <li key={entry} style={{ '--catalog-order': index }}>{entry}</li>)}
          </ol>
        ) : (
        <ul className={styles.auditCatalogCategories}>
          {categories.map(([category, entries], index) => (
            <li key={category} style={{ '--catalog-order': index }}>
              <h4>{category} <span>{entries.length}</span></h4>
              <ol start={1 + categories.slice(0, index).reduce((total, [, items]) => total + items.length, 0)}>
                {entries.map(entry => <li key={entry}>{entry}</li>)}
              </ol>
            </li>
          ))}
        </ul>
        )}
        <p className={styles.auditLegend}>{scope}</p>
      </div>
    </li>
  )
}

function CompetitiveAudit() {
  const [activeCatalog, setActiveCatalog] = useState(null)

  return (
    <section className={styles.auditPanel} aria-labelledby="apple-competitive-audit">
      <div className={styles.container}>
        <header className={styles.auditHeader}>
          <h2 id="apple-competitive-audit">Competitive analysis</h2>
          <p><strong>How do designers access and apply design knowledge?</strong></p>
          <p>Five design systems were compared across seven interaction stages and three dimensions: information scale, resource distribution, and capabilities.</p>
        </header>

        <section className={styles.auditSection} aria-labelledby="audit-method">
          <h3 id="audit-method">Methodology</h3>
          <p>A tool-assisted structural audit used the previously mapped workflow to review official catalogs, apply counting rules, and check documented capabilities.{' '}
            <a className={styles.briefSource} href="https://www.ergonomics.org.uk/static/aea61ee0-bafd-4710-9bf482e0622a2f4e/HF-in-Health-and-Social-Care-eBook-chapter-3.pdf#page=9">CIEHF · Task analysis ↗</a>{' '}
            <a className={styles.briefSource} href="https://digital.gov/event/2024/06/20/uswds-monthly-call-june-2024/">USWDS · 2024 ↗</a>{' '}
            <a className={styles.briefSource} href="https://doi.org/10.1145/3544548.3581273">ACM CHI · 2023 ↗</a>
          </p>
        </section>

        <section className={styles.auditSection} aria-labelledby="audit-catalog">
          <h3 id="audit-catalog">Information scale</h3>
          <ul className={styles.auditCatalog} aria-label="Component-level catalog entries">
            {auditSystems.map(system => (
              <AuditCatalogEntry
                key={system.name}
                {...system}
                open={activeCatalog === system.name}
                setOpen={update => setActiveCatalog(current => {
                  const isOpen = current === system.name
                  const next = typeof update === 'function' ? update(isOpen) : update
                  return next ? system.name : isOpen ? null : current
                })}
              />
            ))}
          </ul>
          <p><strong>{auditSystems.reduce((total, { count }) => total + count, 0)} component-level catalog entries</strong> across five design systems, December 2026. Counts exclude duplicate, deprecated, and out-of-scope entries. Apple includes native interfaces and system experiences. Fluent 2 covers Web React. Task effort will be evaluated separately.</p>
        </section>

        <section className={styles.auditSection} aria-labelledby="audit-resources">
          <h3 id="audit-resources">Resource distribution</h3>
          <dl className={styles.auditObservations}>
            <div><dt>Knowledge</dt><dd>Documentation and usage guidelines.</dd></div>
            <div><dt>Assets</dt><dd>Design resources and Figma libraries.</dd></div>
            <div><dt>Code</dt><dd>Platform frameworks, React packages, and examples.</dd></div>
          </dl>
          <p>All five systems provide these three resource types. The task determines how often designers need to move between them.</p>
        </section>

        <section className={styles.auditSection} aria-labelledby="audit-capabilities">
          <h3 id="audit-capabilities">Capability comparison</h3>
          <AuditTable label="Documented capabilities across five systems" headers={['Capability', ...auditSystems.map(({ name, label }) => label ?? name)]} rows={auditCapabilities} />
          <p className={styles.auditLegend}>Documented · Via tools = associated tooling · — = unconfirmed. Findings are based on documentation review.</p>
          <div className={styles.auditSourceLinks} aria-label="Official design system sources">
            {auditSystems.map(({ name, source }) => (
              <a key={name} className={styles.briefSource} href={source}>{name} ↗</a>
            ))}
          </div>
        </section>

        <section className={styles.auditSection} aria-labelledby="audit-observations">
          <h3 id="audit-observations">Key findings</h3>
          <dl className={styles.auditObservations}>
            <div><dt>Access · Discover</dt><dd>Designers look across catalogs and documentation to find relevant guidance.</dd></div>
            <div><dt>Interpret · Evaluate</dt><dd>Designers translate guidelines into decisions for the task at hand.</dd></div>
            <div><dt>Retrieve · Adapt · Validate</dt><dd>Designers retrieve and configure components, then check the result against applicable rules.</dd></div>
          </dl>
        </section>

        <section className={styles.auditSection} aria-labelledby="audit-opportunity">
          <h3 id="audit-opportunity">Design opportunity</h3>
          <p>Bring discovery, interpretation, component application, and validation into one workflow that responds to the designer’s intent.</p>
        </section>

        <small className={styles.auditOwnership}>All logos belong to their respective owners. This is an educational redesign project.</small>
      </div>
    </section>
  )
}

function ContextGuidedGeneration() {
  return (
    <div className={styles.auditSection}>
      <h4>Context-guided interface generation</h4>
      <ol className={styles.auditProcess} aria-label="Context-guided generation flow">
        <li>Design intent + Markdown guidance</li>
        <li>AI interprets the request and composes the interface</li>
        <li>Review the generated interface against applicable rules</li>
      </ol>
      <p>Markdown supplies principles, component guidance, and constraints. AI uses them to compose an interface. Guideline adherence is evaluated on the output.</p>
    </div>
  )
}

function GuardrailEvaluation() {
  return (
    <div className={styles.auditSection}>
      <h4>Planned evaluation</h4>
      <p>Compare a conventional Apple HIG workflow, AI with no predefined design-system context, and AI with Markdown context. Use equivalent tasks and acceptance criteria. Repeat both AI conditions with the same model, tools, and settings.</p>
      <dl className={styles.auditObservations}>
        <div><dt>Interaction count</dt><dd>Recorded actions from task start to completion.</dd></div>
        <div><dt>Context switching</dt><dd>Transitions between predefined tools or resource surfaces.</dd></div>
        <div><dt>Completion time</dt><dd>Elapsed time to a valid outcome.</dd></div>
        <div><dt>Guideline adherence</dt><dd>Passed applicable checks ÷ total applicable checks × 100.</dd></div>
      </dl>
      <p>Record task success for every run. Interaction reduction is (baseline actions − proposed actions) ÷ baseline actions × 100 when the baseline is greater than zero. Results are pending.</p>
    </div>
  )
}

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
      const intro = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=540%',
          pin: true,
          scrub: true,
          invalidateOnRefresh: true
        }
      })
      const introPanels = [statementRef.current, projectTypeRef.current]
      introPanels.forEach((panel, index) => {
        const [left, right] = panel.children
        const start = 0.03 + index * 1.16
        intro.fromTo(left, { x: () => stage.clientWidth }, { x: 0, duration: 0.55 }, start)
          .fromTo(right, { xPercent: 100 }, { xPercent: 0, duration: 0.37 }, start + 0.6)
      })
      intro.to({ hold: 0 }, { hold: 1, duration: 0.2 })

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
            <h1>Intelligent Design System Architecture</h1>
          </div>
        </header>

        <section ref={statementRef} className={styles.statement} aria-labelledby="apple-statement">
          <div className={styles.statementContent}>
            <h2 id="apple-statement">A new way to think about design.</h2>
            <div className={styles.statementDetails}>
              <p>Apple’s Human Interface Guidelines explain how to design for its platforms. This project explores what happens when those guidelines become part of the design tool itself.</p>
              <p>Designers can browse a component library, ask an AI guide about a design decision, and explore generated interface previews. The guidelines give them a way to check those suggestions and decide what to keep.</p>
            </div>
          </div>
          <div className={styles.statementArtwork} aria-hidden="true" />
        </section>

        <section ref={projectTypeRef} className={styles.projectType} aria-labelledby="apple-project-type">
          <div className={styles.projectTypeContent}>
            <h2 id="apple-project-type">Designing with guardrails</h2>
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

      <div className={styles.briefStage}>
        <section className={`${styles.container} ${styles.brief}`} aria-labelledby="apple-brief">
          <div className={styles.briefCopy}>
            <h2 id="apple-brief">Brief</h2>
            <p><strong>DESIGN SYSTEMS ARE GOOD.</strong></p>
            <p className={styles.briefFact}>In one experiment, designers completed a task <strong>34% faster</strong> with access to a relevant design system.{' '}<a className={styles.briefSource} href="https://www.figma.com/blog/measuring-the-value-of-design-systems/"><span className={styles.briefSourceMark} aria-hidden="true"><SiFigma aria-hidden="true" /></span>Figma · 2019 ↗</a></p>
            <p className={styles.briefLead}>Design systems simplify design. But navigating them is still a challenge.</p>
            <p>As a design system grows, finding the right component, guideline, or pattern can mean switching between documentation, design files, and code before making a decision.</p>
            <p>Even the most mature design systems remain static, relying on designers to interpret and adapt to them</p>
          </div>
          <img className={styles.briefVisual} src="/images/apple-project/brief-visual.webp"
            alt="Close-up of a curled fern with a water droplet" width={1400} height={1938} loading="lazy" decoding="async" />
        </section>

        <section id="problem-at-scale" className={styles.problemPanel} aria-labelledby="apple-problem-scale">
          <div className={`${styles.container} ${styles.brief} ${styles.briefScale}`}>
            <h2 id="apple-problem-scale">The problem at scale</h2>
            <div className={styles.briefScaleEvidence}>
              <div className={styles.briefEvidence}>
                <h3>Where teams get stuck</h3>
                <dl className={styles.briefStats}>
                  <div><dt>39%</dt><dd>Reported poor documentation</dd></div>
                  <div><dt>35%</dt><dd>Found it unclear what was old, broken, or coming soon</dd></div>
                  <div><dt>26%</dt><dd>Reported poor organization</dd></div>
                </dl>
                <p className={styles.briefNote}>31 responses to a multiple-choice question.{' '}<a className={styles.briefSource} href="https://designsystemssurvey.sparkbox.com/2022/"><span className={styles.briefSourceMark} aria-hidden="true"><img src="/images/apple-project/source-sparkbox.png" alt="" width={12} height={12} /></span>Sparkbox · 2022 ↗</a></p>
              </div>
              <div className={styles.briefEvidence}>
                <p>Browsing components and finding pattern guidance were among the hardest tasks in a U.S. Web Design System usability study.{' '}<a className={styles.briefSource} href="https://digital.gov/event/2024/06/20/uswds-monthly-call-june-2024/"><span className={styles.briefSourceMark} aria-hidden="true"><img src="/images/apple-project/source-uswds.png" alt="" width={12} height={12} /></span>USWDS · 2024 ↗</a></p>
              </div>
              <div className={styles.briefEvidence}>
                <h3>Why adoption is hard</h3>
                <p><strong>76 stakeholder interviews</strong> at SAP identified knowledge gaps and inefficient workflows as barriers to adopting Fiori.{' '}
                  <a className={styles.briefSource} href="https://doi.org/10.1145/3706599.3706705"><span className={styles.briefSourceMark} aria-hidden="true"><SiAcm /></span>CHI EA · 2025 ↗</a>
                </p>
                <p>In a survey of <strong>114 UX practitioners</strong>, difficulty scaling across teams was the most common design-system adoption challenge, accounting for <strong>22% of responses to that question</strong>.{' '}
                  <a className={styles.briefSource} href="https://doi.org/10.1145/3544548.3581273"><span className={styles.briefSourceMark} aria-hidden="true"><SiAcm /></span>CHI · 2023 ↗</a>
                </p>
              </div>
              <div className={styles.briefEvidence}>
                <h3>What scale looks like</h3>
                <p>Amazon’s Cloudscape alone documented <strong>60+ components, 30+ pattern guidelines, and 20+ demos</strong> at launch.{' '}<a className={styles.briefSource} href="https://www.amazon.design/systems-design/cloudscape-open-source-design-system"><span className={styles.briefSourceMark} aria-hidden="true"><SiAmazon aria-hidden="true" /></span>Amazon Design · 2022 ↗</a></p>
              </div>
            </div>
            <p className={styles.briefQuestion}>What if accessing a design system was as simple as asking a question?</p>
          </div>
        </section>
      </div>

      <CurrentWorkflow />

      <section className={styles.understandingPanel} aria-labelledby="apple-understanding-problem">
        <h2 id="apple-understanding-problem" className={styles.understandingTitle}>
          <span>Understanding</span>{' '}
          <span>the</span>{' '}
          <em>problem</em>
        </h2>
        <div className={styles.understandingFindings}>
          <div>
            <h3>Access · Discover</h3>
            <p>Designers have to piece together scattered guidance and know what to search for. Researchers extracted about <strong>3,390 text entries and 450 images</strong> from 30 Material Design component pages. In USWDS testing, none of seven participants used the name <em>Step Indicator</em> when looking for that component.{' '}
              <a className={styles.briefSource} href="https://doi.org/10.3390/electronics13071210">UIGuider · 2024 ↗</a>{' '}
              <a className={styles.briefSource} href="https://digital.gov/event/2024/06/20/uswds-monthly-call-june-2024/">
                <span className={styles.briefSourceMark} aria-hidden="true"><img src="/images/apple-project/source-uswds.png" alt="" width={12} height={12} /></span>
                USWDS · 2024 ↗
              </a>
            </p>
          </div>
          <div>
            <h3>Interpret · Evaluate · Retrieve</h3>
            <p>Designers have to infer when a rule applies and check whether the design asset matches its implementation. The UIGuider study found that much of Material Design’s component guidance was implicit. A study of <strong>114 UX practitioners</strong> found mismatches between design and code libraries and difficulty moving systems between tools.{' '}
              <a className={styles.briefSource} href="https://doi.org/10.3390/electronics13071210">UIGuider · 2024 ↗</a>{' '}
              <a className={styles.briefSource} href="https://doi.org/10.1145/3544548.3581273"><span className={styles.briefSourceMark} aria-hidden="true"><SiAcm /></span>CHI · 2023 ↗</a>
            </p>
          </div>
          <div>
            <h3>Adapt · Validate</h3>
            <p>Designers have to fit existing components to the product and then check the result against the guidelines. Requests for new or improved components made up <strong>37.1%</strong> of issues analyzed in open-source design systems. Google researchers describe manually finding and fixing guideline violations as time-consuming.{' '}
              <a className={styles.briefSource} href="https://arxiv.org/abs/2205.10713">Design systems study · 2022 ↗</a>{' '}
              <a className={styles.briefSource} href="https://doi.org/10.1145/3613905.3637135"><span className={styles.briefSourceMark} aria-hidden="true"><SiAcm /></span>Google Research · 2024 ↗</a>
            </p>
          </div>
          <p className={styles.understandingInsight}>Design systems standardize the outcome. Designers still have to find, interpret, adapt, and validate the guidance.</p>
        </div>
      </section>

      <CompetitiveAudit />

      <section className={styles.audiencePanel} aria-labelledby="apple-design-audience">
        <div className={styles.container}>
          <div className={styles.audienceCopy}>
            <h2 id="apple-design-audience">Who are we designing for?</h2>
            <h3>UI/UX and product designers</h3>
            <p>Designed for those working with established design systems, Guardrail helps translate design intent into interfaces guided by the system’s components, patterns and principles.</p>
            <p>Reduce the effort of navigating complex design systems, interpreting guidelines and making repetitive decisions, giving designers more room to focus on their creative intent while retaining control over the outcome.</p>
          </div>
          <img className={styles.audienceImage} src="/images/apple-project/audience-people.webp" alt="Close-up of a dried flower stem" loading="lazy" decoding="async" width={1000} height={1422} />
        </div>
      </section>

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
                {id === 'knowledge' && <ContextGuidedGeneration />}
                {id === 'interaction' && <GuardrailEvaluation />}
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

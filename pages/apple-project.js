import Head from 'next/head'
import { useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger'
import { SiAcm, SiAmazon, SiAmazonaws, SiApple, SiAtlassian, SiFigma, SiIbm, SiMicrosoft } from 'react-icons/si'
import { FiPaperclip } from 'react-icons/fi'
import AppleSymbolPanel, { animateAppleSymbols, animateVerticalSymbolWires } from '../components/AppleSymbolPanel'
import FlutedShader from '../components/FlutedShader'
import { appleCatalog, atlassianCatalog, carbonCatalog, cloudscapeCatalog, fluentCatalog } from '../lib/apple-audit-catalogs'
import { appleScreens } from '../lib/apple-project-media.mjs'
import styles from '../styles/AppleProject.module.css'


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

function SolutionArrow({ className }) {
  return (
    <svg className={className} width="12" height="20" viewBox="0 0 12 20" preserveAspectRatio="none" aria-hidden="true">
      <path fill="currentColor" d="M5 0h2v13h4l-5 7-5-7h4z" />
    </svg>
  )
}

function SolutionPromptPreview() {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef(null)
  const previewId = useId()

  return (
    <li
      className={styles.solutionPromptNode}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true) }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) setOpen(false)
      }}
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
        className={styles.solutionPromptTrigger}
        aria-expanded={open}
        aria-controls={previewId}
        onClick={event => setOpen(current => event.nativeEvent.pointerType === 'mouse' ? true : !current)}
      >
        <strong>Chat interface</strong>
        <span>Ask a design question or describe what to make.</span>
      </button>
      <SolutionArrow className={styles.solutionDownArrow} />
      {open && (
        <div id={previewId} className={styles.solutionPromptPreview}>
          <div className={styles.solutionComposer}>
            <span aria-hidden="true">+</span>
            <span className={styles.solutionComposerTyping}>show me primary button</span>
            <span aria-hidden="true">↵</span>
          </div>
        </div>
      )}
    </li>
  )
}

const solutionChatWords = [
  ...'Use a primary button for the main action. See'.split(' '),
  { reference: 'Buttons ↗' },
  ...'for guidance on prominence. Keep the label short and action-led. See'.split(' '),
  { reference: 'Writing ↗' },
  ...'for guidance on labels.'.split(' ')
]

const solutionPreviews = {
  chat: (
    <div className={styles.solutionChatReply}>
      <strong>AI response</strong>
      <p>
        {solutionChatWords.map((word, index) => (
          <span key={index} style={{ '--chat-part': index }}>
            {typeof word === 'string' ? word : <u>{word.reference}</u>}{' '}
          </span>
        ))}
      </p>
      <div className={styles.solutionChatToolbar} aria-hidden="true">
        <span title="Add">+</span>
        <span title="Attach file"><FiPaperclip /></span>
        <span title="Enter">↵</span>
      </div>
    </div>
  ),
  tokens: (
    <dl className={styles.solutionTokenList}>
      <div><dt><i /> Color</dt><dd><code>#000000</code></dd></div>
      <div><dt>Type</dt><dd><code>16px / 24px</code></dd></div>
      <div><dt>Spacing</dt><dd><code>4 · 8 · 16px</code></dd></div>
      <div><dt>Corner radius</dt><dd><code>0px</code></dd></div>
    </dl>
  ),
  components: (
    <div className={styles.solutionComponentGrid}>
      <span className={styles.solutionSampleButton}>Primary button</span>
      <span>Text field</span>
      <span>☑ Checkbox</span>
      <span>Tab <u>Active</u></span>
      <small>Sizes 24 / 32 / 44px · Radius 0px</small>
    </div>
  ),
  guidelines: (
    <>
      <ul className={styles.solutionGuidelineList}>
        <li>Use a primary button for the main action.</li>
        <li>Give it a clear, action-led label.</li>
        <li>Keep keyboard focus visible.</li>
      </ul>
      <pre>{'variant: primary\nlabel: "Continue"\nfocusVisible: true'}</pre>
    </>
  ),
  guidance: (
    <>
      <div className={styles.solutionAiSignal}><span /><span /><span /></div>
      <p>AI is checking component guidance</p>
    </>
  ),
  draft: (
    <>
      <div className={styles.solutionDraft}><i /><i /><i /></div>
      <p>AI is composing an interface</p>
    </>
  ),
  canvas: (
    <>
      <div className={styles.solutionCanvas}>
        <div className={styles.solutionSelection}>
          <span>Continue</span>
          <i /><i /><i /><i />
        </div>
        <span className={styles.solutionCanvasPointer}>↖</span>
      </div>
      <p>Move or resize the selected component</p>
    </>
  ),

}

function SolutionPreview({ kind }) {
  return <div className={styles.solutionBlockPreview}>{solutionPreviews[kind]}</div>
}

function SolutionReviewPreview() {
  return (
    <div className={styles.solutionBlockPreview}>
      <div className={styles.solutionReviewContext}>
        <strong>Selected text</strong>
        <p>“Use a <mark>primary button for the main action</mark>.”</p>
      </div>
      <p><strong>AI</strong> · Does this match your intent?</p>
      <div className={styles.solutionDecision} aria-label="AI-suggested replies">
        <span>Yes</span><span>No</span><span>Revise</span>
      </div>
      <div className={styles.solutionReviewComposer} aria-hidden="true">
        <span>Message AI…</span><span>↵</span>
      </div>
    </div>
  )
}

function SolutionOverview() {
  function toggleTouchPreview(event) {
    if (event.pointerType !== 'touch') return
    const block = event.target.closest('[tabindex="0"]')
    if (!block || !event.currentTarget.contains(block)) return
    const current = event.currentTarget.querySelector('[data-touch-preview]')
    current?.removeAttribute('data-touch-preview')
    if (current !== block) {
      block.focus({ preventScroll: true })
      block.dataset.touchPreview = ''
    }
  }


  return (
    <section className={styles.solutionPanel} aria-labelledby="apple-solution">
      <div className={styles.container}>
        <div className={styles.solutionCopy}>
          <h2 id="apple-solution">Solution and ideation</h2>
          <p className={styles.solutionIntro}>I explored multiple interaction flows and interface layouts through rough wireframes, iterating on how designers could access system knowledge and translate their intent into interfaces. These explorations informed the final interaction model.</p>
        </div>
        <div className={styles.solutionDiagram} aria-labelledby="apple-intended-flow">
          <h3 id="apple-intended-flow">Intelligent design system architecture</h3>
          <ol
            className={styles.solutionSteps}
            onPointerUp={toggleTouchPreview}
            onBlur={event => {
              if (event.target === event.currentTarget.querySelector('[data-touch-preview]')) {
                event.target.removeAttribute('data-touch-preview')
              }
            }}
          >
            <SolutionPromptPreview />
            <li className={styles.solutionKnowledge}>
              <strong>AI retrieves system knowledge</strong>
              <ul className={styles.solutionResources}>
                <li tabIndex={0}><strong>Design tokens</strong><span>Color, type, spacing</span><SolutionPreview kind="tokens" /></li>
                <li tabIndex={0}><strong>Visual components</strong><span>Controls and patterns</span><SolutionPreview kind="components" /></li>
                <li tabIndex={0}><strong>Guidelines</strong><span>Usage and accessibility</span><SolutionPreview kind="guidelines" /></li>
              </ul>
            </li>
            <li className={styles.solutionBranches}>
              <div className={styles.solutionNode} tabIndex={0}><SolutionArrow className={styles.solutionBranchArrow} /><strong>Find guidance</strong><span>Review answers and references.</span><SolutionPreview kind="guidance" /></div>
              <div className={styles.solutionNode} tabIndex={0}><SolutionArrow className={styles.solutionBranchArrow} /><strong>Generate a draft</strong><span>Compose an interface from the intent and guidance.</span><SolutionPreview kind="draft" /></div>
            </li>
            <li className={`${styles.solutionBranches} ${styles.solutionRefine}`}>
              <div className={styles.solutionNode} tabIndex={0}>
                <SolutionArrow className={styles.solutionWorkspaceArrow} />
                <strong>Chat interface (output)</strong>
                <span>Continue in the same chat where you set the intent.</span>
                <SolutionPreview kind="chat" />
              </div>
              <div className={styles.solutionNode} tabIndex={0}>
                <SolutionArrow className={styles.solutionWorkspaceArrow} />
                <strong>Design canvas</strong>
                <span>Manually edit the layout, components, and content.</span>
                <SolutionPreview kind="canvas" />
              </div>
            </li>
            <li tabIndex={0}>
              <SolutionArrow className={styles.solutionIncomingArrow} />
              <strong>Chat interface (Designer review)</strong><span>Review the selected context and continue the conversation.</span>
              <SolutionReviewPreview />
            </li>
          </ol>
          <div className={styles.solutionLoop}>
            <span aria-hidden="true">↺</span>
            <span><strong>Feedback loop</strong> · Update the intent or give feedback to start another pass.</span>
          </div>
        </div>
      </div>
    </section>
  )
}

const knowledgeReferences = [
  ['Naming design decisions', 'I studied semantic naming to describe each property by its meaning, purpose, and application.', [
    ['Smart Interface Design Patterns', 'https://smart-interface-design-patterns.com/articles/naming-design-tokens/']
  ]],
  ['Platform-specific semantics', 'I reviewed Apple’s guidance to understand how color roles, typography, and button hierarchy express intent on the platform.', [
    ['Apple HIG · Color', 'https://developer.apple.com/design/human-interface-guidelines/color'],
    ['Typography', 'https://developer.apple.com/design/human-interface-guidelines/typography'],
    ['Buttons', 'https://developer.apple.com/design/human-interface-guidelines/buttons']
  ]],
  ['Scalable design data', 'I explored structured token values, types, and references so design decisions can be reused as the system grows.', [
    ['Design Tokens Community Group · 2025', 'https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/']
  ]],
  ['Knowledge organization', 'UIGuider explores how structured documentation can help interpret guidelines and detect violations.', [
    ['UIGuider · 2024', 'https://doi.org/10.3390/electronics13071210']
  ]],
  ['AI-readable context', 'Cloudscape exposes documentation in Markdown and JSON for AI-assisted workflows.', [
    ['AWS Cloudscape · AI Tools Support', 'https://cloudscape.design/get-started/for-developers/ai-tools-support/']
  ]]
]

function PrimaryButtonSample() {
  return <span className={styles.knowledgeButton}>Continue</span>
}

function SharedComponentDemo() {
  return (
    <div className={styles.knowledgeDemo}>
      <figure className={styles.knowledgeReuse}>
        <figcaption className={styles.knowledgeReuseSource}>
          <strong>Shared component</strong><code>Button / Primary</code>
        </figcaption>
        <div className={styles.knowledgeReusePaths}>
          <div className={styles.knowledgeReuseScreen}>
            <strong>What the designer sees</strong>
            <PrimaryButtonSample />
          </div>
          <div className={styles.knowledgeReuseMachine}>
            <strong>What AI receives</strong>
            <div className={styles.knowledgeReuseCode}><code>button.primary.passive</code></div>
          </div>
        </div>
      </figure>
    </div>
  )
}

const knowledgePalettes = [
  { label: 'Blue', value: '#0066CC' },
  { label: 'Violet', value: '#6D38B1' },
  { label: 'Green', value: '#14664C' }
]

function KnowledgePaletteExample() {
  const [palette, setPalette] = useState(knowledgePalettes[0])

  return (
    <>
      <div className={styles.knowledgePaletteOptions} role="group" aria-label="Example color palette">
        {knowledgePalettes.map(option => (
          <button
            key={option.label}
            type="button"
            aria-pressed={palette === option}
            onClick={() => setPalette(option)}
          >
            <span aria-hidden="true" style={{ backgroundColor: option.value }} />
            {option.label}
          </button>
        ))}
      </div>
      <div className={styles.knowledgeTokenTree} style={{ '--knowledge-example-accent': palette.value }}>
        <p><span>Value</span><code aria-live="polite">{palette.value}</code></p>
        <p><span>Palette token</span><code>color.accent</code></p>
        <ul>
          <li><code>color.background.action</code><PrimaryButtonSample /></li>
          <li><code>color.text.link</code><span className={styles.knowledgeLink}>Learn more</span></li>
        </ul>
      </div>
    </>
  )
}

function StructuringDesignKnowledge() {
  return (
    <section className={styles.knowledgeChallenge} aria-labelledby="apple-knowledge-challenge">
      <div className={styles.container}>
        <header>
          <p className={styles.challengeLabel}>Challenge 01</p>
          <h2 id="apple-knowledge-challenge">Structuring design knowledge</h2>
          <p>I explored design token architectures, semantic naming conventions, and component taxonomies to see how design decisions could be represented as structured data. The goal was to preserve what each decision means and when to apply it, so designers and AI can use the same system knowledge as it grows.</p>
        </header>

        <div>
          <h3>Research and references</h3>
          <ul className={styles.knowledgeReferences}>
            {knowledgeReferences.map(([title, body, references]) => (
              <li key={title}>
                <h4>{title}</h4>
                <p>{body}</p>
                <div className={styles.knowledgeSourceLinks}>
                  {references.map(([source, url]) => <a key={url} className={styles.briefSource} href={url}>{source} ↗</a>)}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Organizing the information</h3>
          <div className={styles.knowledgeDiagrams}>
            <figure>
              <figcaption><strong>How a token gets its name</strong><span>Start with the broadest category, then add the details that identify the token.</span></figcaption>
              <div className={styles.knowledgeDirection}>
                <div className={styles.knowledgeSlope} aria-hidden="true" />
                <div className={styles.knowledgeDirectionLabels}><span>Generic</span><span>Specific</span></div>
              </div>
              <ol className={styles.knowledgeName}>
                {['type', 'element', 'attribute', 'purpose', 'prominence', 'size', 'speed', 'state', 'index'].map(name => (
                  <li key={name}><code>[{name}]</code></li>
                ))}
              </ol>
              <a className={styles.briefSource} href="https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676">Nathan Curtis · EightShapes ↗</a>
            </figure>
            <figure>
              <figcaption><strong>One value, two roles</strong><span>A shared color can serve different parts of an interface.</span></figcaption>
              <KnowledgePaletteExample />
              <a className={styles.briefSource} href="https://medium.com/@NateBaldwin/creating-a-flexible-design-token-taxonomy-for-intuits-design-system-81c8ff55c59b">Nate Baldwin · Intuit ↗</a>
            </figure>
          </div>
        </div>

        <div className={styles.knowledgeDecision}>
          <h3>One knowledge source, two applications</h3>
          <p><strong>Design decision.</strong> Give shared components specific names such as <code>button.primary.passive</code> so AI can identify and call the exact variant directly. Designers and AI use the same component, and the name keeps lookup lightweight.</p>
          <SharedComponentDemo />
        </div>
      </div>
    </section>
  )
}


/* eslint-disable @next/next/no-img-element */
const interactionWireframes = [
  ['guided-conversation', 'Guided AI conversation', 'Ask a design question and follow links in the AI response to the relevant design guidelines.', 'A sidebar beside a conversation with highlighted links and a wide input area'],
  ['split-view-canvas', 'Designing with AI', 'Edit the UI directly in the split-view canvas, then ask AI to audit it against the design system.', 'A sidebar and input area alongside a canvas with two stacked frames'],
  ['component-browser', 'Component browser', 'Browse the design system’s catalog the way you would on the web, inside the app.', 'A sidebar next to a three-by-three grid of component placeholders'],
  ['inline-suggestions', 'Inline suggestions', 'Scroll through the specific guideline or code reference you need.', 'Text interspersed with reference cards in the main workspace'],
  ['focused-editor', 'Focused editor', 'Ask for a specific detail and let AI take you to the exact information in context.', 'A blue outline around the referenced area above an action button']
]

function GuardrailWireframes() {
  return (
    <section className={styles.wireframePanel} aria-labelledby="apple-interaction-wireframes">
      <div className={styles.container}>
        <header>
          <h2 id="apple-interaction-wireframes">Interaction wireframes</h2>
          <p>I sketched five layouts to explore how designers could ask for guidance, browse components, and work on an interface.</p>
        </header>
        <div className={styles.wireframeGallery}>
          {interactionWireframes.map(([file, title, description, alt]) => (
            <figure key={file}>
              <img src={`/images/apple-project/wireframes/${file}.svg`} alt={alt} width={2672} height={1644} loading="lazy" decoding="async" />
              <figcaption><strong>{title}</strong><p>{description}</p></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

const guardrailInterfaceScreens = [
  ['pattern-library', 'Design system library', 'A browsable grid of design patterns with a sidebar for foundations, components, and inputs.', 1477],
  ['guided-conversation', 'Guided AI conversation', 'A conversation workspace with suggested questions about Apple’s Human Interface Guidelines.', 1477],
  ['design-workspace', 'Design workspace', 'AI conversation and editable canvas side by side, with two alarm app screens on the canvas.', 1327],
  ['accessibility-overview', 'Documentation', 'The accessibility overview with supporting illustrations and a documentation sidebar.', 1331],
  ['design-guideline-detail', 'AI-guided reference', 'AI directs the designer to the relevant passage and highlights it in the design system documentation.', 1330],
  ['accessibility-technologies', 'Documentation', 'A grid of illustrated topics for VoiceOver, Voice Control, Switch Control, and Assistive Access.', 1328]
]

function GuardrailInterface() {
  return (
    <section className={styles.interfacePanel} aria-labelledby="apple-interface-design">
      <div className={styles.container}>
        <h2 id="apple-interface-design">Interface design</h2>
        <div className={styles.interfaceGallery}>
          {guardrailInterfaceScreens.map(([file, title, alt, height]) => (
            <figure key={file}>
              <figcaption>{title}</figcaption>
              <picture>
                <source type="image/jxl" srcSet={`/images/apple-project/hero-ui/${file}.jxl`} />
                <img src={`/images/apple-project/hero-ui/${file}.webp`} alt={alt} width={2400} height={height} loading="lazy" decoding="async" />
              </picture>
            </figure>
          ))}
        </div>
        <footer className={styles.interfaceTools}>
          <h3>Tools and resources</h3>
          <ul>
            <li>Xcode</li>
            <li>Figma</li>
            <li>Codex</li>
            <li>Gemini API</li>
            <li>Apple Design System</li>
            <li>SF Symbols</li>
            <li>VS Code</li>
          </ul>
        </footer>
      </div>
    </section>
  )
}

const prototypeCards = [
  { screen: 'hig-library', title: 'Design system library', description: 'Browse Apple’s design guidelines inside the app.' },
  { screen: 'hig-assistant', title: 'AI guidance', description: 'Ask a question and see the relevant guidance alongside the response.' },
  { screen: 'hig-preview', title: 'Design workspace', description: 'Review an AI-generated interface alongside the conversation.' },
  { screen: 'prototype-guideline-sidebar', title: 'Guidelines in context', description: 'Read relevant colors and component guidance alongside the AI conversation.' },
  { screen: 'prototype-platform-guidance', title: 'Platform guidance', description: 'Browse platform-specific documentation, including guidance for visionOS.' }
]

function GuardrailPrototype() {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState(null)
  const active = hovered ?? selected

  return (
    <section className={styles.prototypePanel} aria-labelledby="apple-prototype">
      <div className={styles.container}>
        <h2 id="apple-prototype">Prototype</h2>
        <div className={styles.prototypePills} onPointerLeave={() => setHovered(null)}>
          {prototypeCards.map(({ screen, title, description }, index) => {
            const variants = appleScreens[screen]
            const [jxl, webp, width, height] = variants[1] ?? variants[0]
            const expanded = active === index
            return (
              <button
                key={screen}
                type="button"
                className={styles.prototypePill}
                data-expanded={expanded}
                aria-expanded={expanded}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(index) }}
                onFocus={() => setSelected(index)}
                onClick={() => setSelected(index)}
              >
                <picture aria-hidden="true">
                  <source type="image/jxl" srcSet={jxl} />
                  <img src={webp} alt="" width={width} height={height} loading="lazy" decoding="async" />
                </picture>
                <span className={styles.prototypePillCopy}>
                  <strong>{title}</strong>
                  <span className={styles.prototypeDescription} aria-hidden={!expanded}>{description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function GuardrailVideo({
  src = '/videos/apple-project/guardrail-loop.mp4',
  poster = '/images/apple-project/guardrail-loop-poster.webp',
  label = 'Guardrail design system demonstration',
  width = 1440,
  height = 810
}) {
  const ref = useRef(null)
  const [nearViewport, setNearViewport] = useState(false)
  const [manualPlayback, setManualPlayback] = useState(false)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(hover: none) and (prefers-reduced-motion: reduce)')
    const syncMotion = () => {
      setManualPlayback(reducedMotion.matches)
      if (reducedMotion.matches) ref.current?.pause()
    }
    syncMotion()
    reducedMotion.addEventListener('change', syncMotion)
    if (typeof IntersectionObserver === 'undefined') {
      setNearViewport(true)
      return () => reducedMotion.removeEventListener('change', syncMotion)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true)
        observer.disconnect()
      }
    }, { rootMargin: '600px 0px' })
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  useEffect(() => {
    if (nearViewport && !manualPlayback && window.matchMedia('(hover: none)').matches) {
      let active = true
      ref.current.play().catch(() => { if (active) setManualPlayback(true) })
      return () => { active = false }
    }
  }, [nearViewport, manualPlayback])

  return (
    <video
      ref={ref}
      className={styles.guardrailVideo}
      src={nearViewport ? src : undefined}
      poster={nearViewport ? poster : undefined}
      aria-label={label}
      autoPlay={!manualPlayback}
      controls={manualPlayback}
      muted
      loop
      playsInline
      preload="none"
      width={width}
      height={height}
    />
  )
}

function GuardrailReflections() {
  return (
    <div className={styles.reflectionPanel}>
      <div className={styles.container}>
        <section aria-labelledby="apple-user-testing">
          <h2 id="apple-user-testing">User testing</h2>
          <p className={styles.reflectionStatus}>Work in progress</p>
          <p>The next phase focuses on evaluating how designers interact with the proposed system through representative design tasks.</p>
          <AuditTable
            label="Planned user testing criteria"
            headers={['Evaluation criteria', 'Focus']}
            rows={[
              ['Discoverability', 'Ease of accessing relevant design knowledge'],
              ['Interaction effort', 'Actions and tool switches required'],
              ['Design accuracy', 'Adherence to applicable guidelines'],
              ['Creative control', 'Ability to review, edit, and refine outputs']
            ]}
          />
          <p>The goal is to understand whether the proposed interaction model reduces unnecessary effort while preserving the designer’s control over the outcome.</p>
        </section>

        <section aria-labelledby="apple-challenges-and-learnings">
          <h2 id="apple-challenges-and-learnings">Challenges &amp; learnings</h2>
          <p>One of the biggest challenges was structuring design knowledge in a way that both humans and AI could understand. Working on this project gave me a deeper understanding of design systems, scalability, and the relationship between design and engineering.</p>
          <ul className={styles.reflectionLearnings}>
            <li><strong>Make design rules explicit.</strong> AI needs clear semantics and constraints to interpret design intent.</li>
            <li><strong>Balance consistency with flexibility.</strong> Give designers room to make creative decisions within the guidelines.</li>
            <li><strong>Preserve editability.</strong> Generating an interface is only useful if designers can refine it.</li>
            <li><strong>Design for scale early.</strong> Consistent naming and structured knowledge make future extensions easier.</li>
          </ul>
        </section>

        <section aria-labelledby="apple-takeaway">
          <h2 id="apple-takeaway">Takeaway</h2>
          <p>This project changed how I think about design systems. Designers traditionally discover, interpret, and apply system knowledge themselves. With AI, the system becomes something they can talk to, ask for guidance, and create alongside.</p>
        </section>
      </div>
    </div>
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
        [guidelinePanelRef.current, guidelineRedrawRef],
        [symbolPanelRef.current, symbolRedrawRef]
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

      const scenes = panels.map(([panel, redraw]) => {
        const track = panel.parentElement
        const scene = animateAppleSymbols(panel, () => redraw.current?.())
        ScrollTrigger.create({
          trigger: track,
          animation: scene.timeline,
          start: 'top top',
          end: () => `+=${track.offsetHeight - panel.offsetHeight}`,
          scrub: panel === guidelinePanelRef.current ? 0.18 : true,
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

      <SolutionOverview />
      <StructuringDesignKnowledge />

      <div className={styles.guidelineScene}>
        <AppleSymbolPanel ref={guidelinePanelRef} redrawRef={guidelineRedrawRef} wireframe />
      </div>
      <div className={styles.symbolScene}>
        <AppleSymbolPanel ref={symbolPanelRef} redrawRef={symbolRedrawRef} />
      </div>
      <GuardrailWireframes />
      <GuardrailInterface />
      <GuardrailVideo />
      <GuardrailPrototype />
      <GuardrailVideo
        src="/videos/apple-project/guardrail-reference.mp4"
        poster="/images/apple-project/guardrail-reference-poster.webp"
        label="Guardrail locating the relevant passage in Apple’s Human Interface Guidelines"
        width={1814}
        height={1020}
      />

      <GuardrailReflections />

      <section className={styles.thankYouPanel} aria-labelledby="apple-thank-you">
        <h2 id="apple-thank-you">Thank you</h2>
      </section>
    </main>
  )
}

export default function AppleProject() {
  return (
    <>
      <Head><title>Apple design system | Mukil Kumar</title></Head>
      <Project />
    </>
  )
}

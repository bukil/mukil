import { useState } from 'react'
import { createPortal } from 'react-dom'
import PortfolioImage from '../PortfolioImage'
import styles from '../../styles/Daksha.module.css'
import ExperienceModes from './ExperienceModes'
import RevealWords from './RevealWords'
import assets from './project-assets.json'

function FigurePair({ children }) {
  const columns = children.map(({ props }) => {
    const { width, height } = assets[props.name]
    return `${width / height}fr`
  })
  return (
    <div className={styles.figurePair} style={{ '--columns': columns.join(' ') }}>
      {children}
    </div>
  )
}

function ProjectFigure({ name, alt, caption, previewTitle = caption, className = '', wide = false }) {
  const asset = assets[name]
  const [preview, setPreview] = useState(null)
  const showPreview = event => {
    if (event.pointerType !== 'mouse') return
    setPreview(true)
  }
  const hidePreview = () => setPreview(false)
  return (
    <figure
      className={`${styles.projectFigure} ${className}`}
      data-case-reveal
    >
      <PortfolioImage
        onPointerEnter={showPreview}
        onPointerLeave={hidePreview}
        onPointerCancel={hidePreview}
        src={asset.src}
        srcSet={
          asset.variants.length
            ? [
                ...asset.variants.map(v => `${v.src} ${v.width}w`),
                `${asset.src} ${asset.width}w`
              ].join(', ')
            : undefined
        }
        sizes={
          wide
            ? 'calc(100vw - 48px)'
            : '(max-width: 759px) calc(100vw - 40px), calc(50vw - 36px)'
        }
        width={asset.width}
        height={asset.height}
        alt={alt}
        loading="eager"
        fetchPriority="low"
        decoding="async"
      />
      {preview !== null && createPortal(
        <div className={styles.imagePreview} style={{ "--ratio": asset.width / asset.height }} aria-hidden="true" data-visible={preview}>
          <PortfolioImage src={asset.src} sizes="70vw" alt="" />
          <strong>{previewTitle}</strong>
        </div>,
        document.body
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Chapter({ id, number, label, title, text, children }) {
  const content = (
    <>
      <div className={styles.caseHeading} data-case-reveal>
        <span className={styles.caseKicker}>
          {number} / {label}
        </span>
        <div>
          <h2 id={`${id}-title`}>
            <RevealWords text={title} />
          </h2>
          {text && <p>{text}</p>}
        </div>
      </div>
      {children}
    </>
  )
  return (
    <section
      id={id}
      data-case-chapter
      className={`${styles.caseSection} ${
        id === 'prototype' ? styles.prototypeRunway : ''
      }`}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
    >
      {id === 'prototype' ? (
        <div className={styles.prototypeSticky}>{content}</div>
      ) : (
        content
      )}
    </section>
  )
}

export default function CaseStudy({
  motionEnabled,
  navigate,
  storyController,
  sceneStatus
}) {
  return (
    <div id="project-notes" className={styles.caseStudy} tabIndex={-1}>
      <div className={styles.caseIntro}>
        <span className={styles.caseKicker}>DAKSHA IN ORBIT / 2026</span>
        <h2>Designing a way into the mission.</h2>
        <dl className={styles.projectCredits}>
          <div>
            <dt>DESIGN</dt>
            <dd>Mukil Kumar</dd>
          </div>
          <div>
            <dt>GUIDANCE</dt>
            <dd>Prof. Jayesh Pillai</dd>
          </div>
          <div>
            <dt>CLIENT</dt>
            <dd>Prof. Varun Bhalerao</dd>
          </div>
          <div>
            <dt>CONTEXT</dt>
            <dd>IDC, IIT Bombay</dd>
          </div>
        </dl>
      </div>
      <Chapter
        id="project-brief"
        number="01"
        label="THE BRIEF"
        title="Make the mission approachable."
        text="A VR platform that introduces students and new audiences to Daksha’s mission, structure, and components."
      >
        <ProjectFigure
          name="mission-organisations"
          caption="Mission partners"
          alt="Daksha collaboration logos including IIT Bombay, TIFR, Raman Research Institute, IUCAA, and ISRO"
          wide
        />
        <ol className={styles.processLine}>
          {['Research', 'Explore concepts', 'Build & iterate', 'Test'].map(
            (item, index) => (
              <li key={item}>
                <span>0{index + 1}</span>
                {item}
              </li>
            )
          )}
        </ol>
      </Chapter>

      <Chapter
        id="research"
        number="02"
        label="RESEARCH"
        title="Understand the instrument."
        text="Mission papers, laboratory visits, and the Daksha team grounded the experience in the actual satellite."
      >
        <FigurePair>
          <ProjectFigure
            name="mission-literature"
            alt="Daksha mission papers reviewed during research"
            caption="Mission literature"
          />
          <ProjectFigure
            name="detector-test-bench"
            alt="Detector hardware and electronics at a laboratory workstation"
            caption="The physical instrument"
          />
        </FigurePair>
        <FigurePair>
          <ProjectFigure
            name="student-team"
            alt="The Daksha student team at IIT Bombay"
            caption="The Daksha student team"
          />
          <ProjectFigure
            name="lab-research-visit"
            alt="A researcher working at an instrument bench"
            caption="Research in the lab"
          />
        </FigurePair>
      </Chapter>

      <Chapter
        id="ideation"
        number="03"
        label="INTERACTION CONCEPTS"
        title="Learn by exploring."
        text="Anchor information to components. Let learners take the structure apart and put it back together."
      >
        <FigurePair>
          <ProjectFigure
            name="concept-data-anchoring"
            alt="Sketch of information anchored to a spacecraft component in VR"
            caption="Information in context"
          />
          <ProjectFigure
            name="concept-assembly"
            alt="Sketch of controller-based assembly in VR"
            caption="Hands-on assembly"
          />
        </FigurePair>
        <FigurePair>
          <ProjectFigure
            name="brand-colour-studies"
            alt="Original Daksha identity and colour explorations"
            caption="Identity explorations"
          />
          <ProjectFigure
            name="vr-interface-buttons"
            alt="Solid Home and Satellite View icons with text labels"
            caption="VR interface studies"
          />
        </FigurePair>
      </Chapter>

      <Chapter
        id="assets"
        number="04"
        label="ASSET DEVELOPMENT"
        title="A structure you can inspect."
        text="Satellite assets developed with the Daksha team, balancing technical correctness and visual clarity."
      >
        <FigurePair>
          <ProjectFigure
            name="model-development"
            alt="Exploded Daksha model showing its subassemblies"
            caption="Exploded model study"
          />
          <ProjectFigure
            name="model-structure"
            alt="Daksha model showing the internal frame and detector housings"
            caption="Component hierarchy"
          />
        </FigurePair>
      </Chapter>

      <Chapter
        id="development"
        number="05"
        label="ITERATION"
        title="Navigation within reach."
        text="The entry menu evolved into four learning modes. Wrist-based controls keep navigation close at hand."
      >
        <FigurePair>
          <ProjectFigure
            name="navigation-before"
            alt="Earlier VR menu with three mode cards"
            caption="Earlier menu"
          />
          <ProjectFigure
            name="navigation-after"
            alt="Revised VR menu with four learning modes"
            caption="Four distinct entry points"
          />
        </FigurePair>
        <ProjectFigure
          name="ui-navigation-controls"
          alt="Home and Satellite View navigation controls"
          caption="Navigation within reach"
          className={styles.controlsFigure}
        />
      </Chapter>

      <Chapter
        id="prototype"
        number="06"
        label="THE EXPERIENCE"
        title="Four ways to understand Daksha."
        text="Orbit, inspect, assemble, and discover the people behind the mission."
      >
        <ExperienceModes
          motionEnabled={motionEnabled}
          storyController={storyController}
          sceneStatus={sceneStatus}
        />
        <ProjectFigure
          name="prototype-menu"
          alt="The VR prototype’s four mode cards in front of Earth"
          caption="VR orbit menu"
          wide
          className={styles.prototypeFigure}
        />
      </Chapter>

      <Chapter
        id="usage"
        number="07"
        label="CONTEXT"
        title="Designed for real spaces."
        text="Compact layouts and stationary controls support classrooms, labs, and public outreach."
      >
        <div className={styles.usageGrid}>
          {[
            ['Classroom', '3 × 2 m', 'usage-classroom'],
            ['Laboratory', '2 × 2 m', 'usage-laboratory'],
            ['Exhibition', '2 × 2 m', 'usage-exhibition']
          ].map(([title, size, image]) => (
            <article key={title}>
              <ProjectFigure
                name={image}
                previewTitle={title}
                alt={`${title} interaction space plan, ${size}`}
              />
              <div className={styles.usageLabel}>
                <h3>{title}</h3>
                <span>{size}</span>
              </div>
            </article>
          ))}
        </div>
      </Chapter>

      <Chapter
        id="testing"
        number="08"
        label="TESTING"
        title="Testing with the lab and newcomers."
        text="I tested mostly with Daksha lab members, who checked scientific accuracy and guided revisions. I also observed newcomers and asked both groups about navigation, controls, readability, and VR comfort. Feedback was largely positive. Participants in both groups navigated the experience from start to finish."
      >
        <figure className={styles.projectFigure} data-case-reveal>
          <video
            className={styles.testingVideo}
            aria-label="Daksha VR headset recording, showing orbit, inspection and assembly"
            src="/videos/daksha/prototype.mp4"
            poster="/videos/daksha/prototype.webp"
            width={1280}
            height={720}
            controls
            playsInline
            preload="none"
          />
          <figcaption>Headset view of orbit, inspection and assembly.</figcaption>
        </figure>
        <ProjectFigure
          name="testing-sessions"
          alt="Participants testing the VR prototype with headsets and controllers, with a mirrored screen view"
          caption="Prototype testing in the lab"
          wide
        />
      </Chapter>

      <Chapter
        id="reflection"
        number="09"
        label="NEXT STEPS"
        title="From structure to signals."
        text="Future work explores moving a source around Daksha, with detector responses and live graphs explaining event localisation."
      >
        <div className={styles.caseEnding}>
          <span>DAKSHA IN ORBIT / 2026</span>
          <a href="#overview" onClick={event => navigate(event, 'overview')}>
            Back to top ↑
          </a>
        </div>
      </Chapter>
    </div>
  )
}

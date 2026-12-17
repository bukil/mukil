import gsap from 'gsap'
import FlutedShader from './FlutedShader'
import {
  FiBell, FiCamera, FiCommand, FiEye, FiHeart, FiLayers, FiMessageCircle, FiMic,
  FiMoon, FiPaperclip, FiSearch, FiSend, FiSettings, FiSliders, FiSun, FiWifi
} from 'react-icons/fi'
import styles from '../styles/AppleSymbolPanel.module.css'

const rows = ['A', 'B', 'C', 'D']
const columns = ['1', '2', '3', '4']
const symbols = [
  FiCommand, FiMessageCircle, FiLayers, FiSliders,
  FiSearch, FiCamera, FiMic, FiBell,
  FiSun, FiMoon, FiWifi, FiSend,
  FiEye, FiHeart, FiPaperclip, FiSettings
]
const reelSteps = [0, 5, 11, 7, 0]
const guidelineFiles = [
  'spacing.md', 'color-theory.md', 'typography.md', 'layout.md',
  'hierarchy.md', 'contrast.md', 'accessibility.md', 'touch-targets.md',
  'safe-areas.md', 'alignment.md', 'components.md', 'states.md',
  'navigation.md', 'motion.md', 'feedback.md', 'adaptivity.md'
]
const promptText = 'Let’s design a chatting app'
const placements = {
  conversation: 1,
  search: 4,
  messages: 13,
  attachment: 14,
  camera: 5,
  microphone: 6,
  send: 11
}
const coordinate = cell => rows[Math.floor(cell / columns.length)] + columns[cell % columns.length]

function SymbolReel({ cell, phone = false }) {
  return (
    <span className={styles.reelWindow} data-phone-glyph={phone ? '' : undefined}>
      <span className={styles.reel} data-symbol-reel>
        {reelSteps.map((offset, index) => {
          const Symbol = symbols[(cell + offset) % symbols.length]
          return <span key={index}><Symbol focusable="false" /></span>
        })}
      </span>
    </span>
  )
}

function Placement({ part }) {
  return (
    <span className={styles.phoneSlot} data-phone-slot={part}>
      <span className={styles.phonePlaceholder} data-phone-placeholder>?</span>
      <SymbolReel cell={placements[part]} phone />
    </span>
  )
}

function ChatPreview() {
  return (
    <div className={styles.device} data-symbol-device aria-hidden="true">
      <span className={styles.coordinate} data-symbol-coordinate>{coordinate(placements.send)}</span>
      <div className={styles.phone}>
        <div className={styles.phoneHeader}>
          <div className={styles.conversation}>
            <span className={styles.phoneAvatar}><Placement part="conversation" /></span>
            <strong>Design team</strong>
          </div>
          <Placement part="search" />
        </div>
        <div className={styles.messages}>
          <p>Can we try the new chat layout?</p>
          <p>Yes, I’ll send it over. <Placement part="messages" /></p>
        </div>
        <div className={styles.composer}>
          <Placement part="attachment" />
          <span className={styles.messageField}>Message</span>
          <Placement part="camera" />
          <Placement part="microphone" />
          <span className={styles.send}><Placement part="send" /></span>
        </div>
      </div>
    </div>
  )
}

function WireframePreview() {
  return (
    <div className={styles.device} data-symbol-device aria-hidden="true">
      <div className={`${styles.phone} ${styles.wireframePhone}`}>
        <div className={styles.wireframeInset} data-layout-part>Top inset</div>
        <div className={styles.wireframeHeader} data-layout-part>
          <span className={styles.wireframePlaceholder} />
          <span className={styles.wireframeText} />
          <span className={styles.wireframePlaceholder} />
        </div>
        <div className={styles.wireframeBody}>
          <span className={styles.wireframeBubble} data-layout-part />
          <span className={styles.wireframeBubble} data-layout-part />
        </div>
        <div className={styles.wireframeComposer} data-layout-part>
          <span className={styles.wireframePlaceholder} />
          <span className={styles.wireframeText} />
          <span className={styles.wireframePlaceholder} />
        </div>
        <div className={styles.wireframeInset} data-layout-part>Bottom inset</div>
      </div>
    </div>
  )
}

function ScanLine({ horizontal }) {
  const line = horizontal ? { 'data-row-line': '' } : { 'data-column-line': '' }
  return (
    <span className={horizontal ? styles.rowLine : styles.columnLine} {...line}>
      {Array.from({ length: rows.length + 1 }, (_, index) => <span key={index} />)}
    </span>
  )
}

export default function AppleSymbolPanel({ ref, redrawRef, wireframe = false }) {
  return (
    <section ref={ref} className={styles.panel} data-guideline-panel={wireframe ? '' : undefined}
      aria-labelledby={wireframe ? 'apple-ai-implementation' : undefined}
      aria-label={wireframe ? undefined : 'Assembling a chat interface from design symbols'}>
      <div className={styles.backdrop} aria-hidden="true">
        <FlutedShader symbols wireframe={wireframe} redrawRef={redrawRef} />
      </div>
      {wireframe && <h2 className={styles.implementationTitle} id="apple-ai-implementation" data-implementation-title>AI implementation</h2>}
      <svg className={styles.connections} aria-hidden="true" focusable="false">
        {rows.map(row => <path key={row} pathLength="1" data-prompt-wire />)}
      </svg>
      <div className={styles.matrix} data-symbol-matrix aria-hidden="true">
        <div className={styles.rowScans}>
          {rows.map(label => (
            <div key={label}>
              <ScanLine horizontal />
              {!wireframe && <span className={styles.rowLabel} data-row-label>{label}</span>}
            </div>
          ))}
        </div>
        {!wireframe && <div className={styles.columnScans}>
          {columns.map(label => (
            <div key={label}>
              <ScanLine />
              <span className={styles.columnLabel} data-column-label>{label}</span>
            </div>
          ))}
        </div>}
        <div className={styles.grid} data-symbol-grid>
          {wireframe ? guidelineFiles.map(file => (
            <div className={styles.guidelineTile} key={file}><span>{file}</span></div>
          )) : symbols.map((_, index) => (
            <div className={styles.lens} key={coordinate(index)}>
              <SymbolReel cell={index} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.prompt} data-symbol-prompt>
        <span className={styles.visuallyHidden}>{promptText}</span>
        <span className={styles.promptSizer} aria-hidden="true">{promptText}</span>
        <span data-symbol-typing aria-hidden="true" />
      </div>

      {wireframe ? <WireframePreview /> : <ChatPreview />}
    </section>
  )
}

function scanMetrics(line, horizontal) {
  const track = line.parentElement
  const overlay = track.parentElement
  return horizontal
    ? { span: track.clientWidth, lead: -overlay.offsetLeft, dimension: 'width', offset: 'left' }
    : { span: track.clientHeight, lead: -overlay.offsetTop, dimension: 'height', offset: 'top' }
}

function scanCell(icons, lineIndex, step, horizontal) {
  return icons[horizontal ? lineIndex * columns.length + step : step * columns.length + lineIndex]
}

function placeScanSegments(lines, icons, horizontal) {
  lines.forEach((line, lineIndex) => {
    const { span, lead, dimension, offset } = scanMetrics(line, horizontal)
    let start = 0
    Array.from(line.children).forEach((segment, step) => {
      const icon = step < columns.length ? scanCell(icons, lineIndex, step, horizontal) : null
      const edge = icon ? lead + (horizontal ? icon.offsetLeft : icon.offsetTop) : span + 1
      segment.style[offset] = `${start}px`
      segment.style[dimension] = `${Math.max(0, edge - start - 1)}px`
      if (icon) start = edge + (horizontal ? icon.offsetWidth : icon.offsetHeight) + 1
    })
  })
}

function addScans(timeline, lines, labels, icons, horizontal) {
  const start = timeline.duration() + 0.14
  const duration = 0.75
  lines.forEach((line, index) => {
    const pass = start + index * 0.46
    const { span, lead, dimension } = scanMetrics(line, horizontal)
    timeline.set(line, { visibility: 'visible' }, pass)
      .fromTo(line, { [dimension]: '0%', opacity: 1 }, { [dimension]: '100%', duration }, pass)
      .to(line, { opacity: 0.35, duration: 0.24 }, pass + duration)
    if (labels[index]) timeline.to(labels[index], { opacity: 1, duration: 0.2 }, pass + duration)

    for (let step = 0; step < columns.length; step++) {
      const icon = scanCell(icons, index, step, horizontal)
      const center = horizontal ? icon.offsetLeft + icon.offsetWidth / 2 : icon.offsetTop + icon.offsetHeight / 2
      const hit = pass + duration * (lead + center) / Math.max(span, 1)
      timeline.to(icon.firstElementChild, {
        scale: 1.11,
        duration: 0.14,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut'
      }, hit)
    }
  })
}

function matrixInset(rowLines) {
  return 6 - rowLines[0].parentElement.parentElement.offsetLeft
}

function connectRowsToPrompt(panel, matrix, prompt, rowLines, wires) {
  const panelRect = panel.getBoundingClientRect()
  const promptRect = prompt.getBoundingClientRect()
  const panelStyle = getComputedStyle(panel)
  const matrixCenter = parseFloat(panelStyle.getPropertyValue('--matrix-center')) / 100
  const matrixTop = panel.clientHeight * matrixCenter - matrix.offsetHeight / 2
  const overlay = rowLines[0].parentElement.parentElement
  const startX = matrixInset(rowLines) + overlay.offsetLeft + overlay.offsetWidth
  const fieldLeft = promptRect.left - panelRect.left
  const radius = Math.min(promptRect.width, promptRect.height) / 2

  wires.forEach((wire, index) => {
    const row = rowLines[index].parentElement
    const startY = matrixTop + row.offsetTop + row.offsetHeight / 2
    const rowY = promptRect.height * (index + 1) / (wires.length + 1)
    const corner = Math.max(radius - rowY, rowY - (promptRect.height - radius), 0)
    const endX = fieldLeft + radius - Math.sqrt(radius * radius - corner * corner)
    const endY = promptRect.top - panelRect.top + rowY
    const span = endX - startX
    const controlX = startX + span * 0.5
    wire.setAttribute('d', `M ${startX} ${startY} C ${controlX} ${startY} ${controlX} ${endY} ${endX} ${endY}`)
  })
}

export function animateVerticalSymbolWires(panel, requestGlassDraw) {
  const matrix = panel.querySelector('[data-symbol-matrix]')
  const prompt = panel.querySelector('[data-symbol-prompt]')
  const typing = prompt.querySelector('[data-symbol-typing]')
  const typingProgress = { length: 0 }
  const revealPrompt = gsap.to(typingProgress, {
    length: promptText.length,
    duration: 1.05,
    ease: 'none',
    snap: { length: 1 },
    onUpdate: () => { typing.textContent = promptText.slice(0, typingProgress.length) },
    scrollTrigger: { trigger: prompt, start: 'top 92%', once: true }
  })
  const resetPrompt = () => {
    revealPrompt.scrollTrigger?.kill()
    revealPrompt.kill()
    typing.textContent = ''
  }
  const tiles = Array.from(matrix.querySelector('[data-symbol-grid]').children)
  const revealGrid = gsap.fromTo(tiles, { opacity: 0, y: 10 }, {
    opacity: 1,
    y: 0,
    duration: .35,
    stagger: .025,
    ease: 'power2.out',
    onUpdate: requestGlassDraw,
    scrollTrigger: { trigger: matrix, start: 'top 88%', once: true }
  })
  const resetGrid = () => {
    revealGrid.scrollTrigger?.kill()
    revealGrid.revert()
  }
  if (panel.hasAttribute('data-guideline-panel')) {
    const title = panel.querySelector('[data-implementation-title]')
    const titleFade = gsap.fromTo(title, { opacity: 1 }, {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: title, start: 'center 48%', end: 'bottom 32%', scrub: true }
    })
    const lines = matrix.querySelectorAll('[data-row-line]')
    const icons = Array.from(matrix.querySelector('[data-symbol-grid]').children)
    const measure = () => placeScanSegments(lines, icons, true)
    const observer = new ResizeObserver(measure)
    observer.observe(matrix)
    measure()
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: matrix, start: 'top 90%', end: 'bottom 50%', scrub: true }
    })
    addScans(timeline, lines, [], icons, true)
    return () => {
      titleFade.scrollTrigger?.kill()
      titleFade.revert()
      resetPrompt()
      resetGrid()
      observer.disconnect()
    }
  }
  const labels = panel.querySelectorAll('[data-column-label]')
  const wires = panel.querySelectorAll('[data-prompt-wire]')

  function positionWires() {
    const bounds = panel.getBoundingClientRect()
    const field = prompt.getBoundingClientRect()
    const endY = field.top - bounds.top

    wires.forEach((wire, index) => {
      const label = labels[index].getBoundingClientRect()
      const startX = label.left - bounds.left + label.width / 2
      const startY = label.bottom - bounds.top + 5
      const endX = field.left - bounds.left + field.width * (0.23 + 0.54 * index / (wires.length - 1))
      const midY = (startY + endY) / 2
      wire.setAttribute('d', `M ${startX} ${startY} C ${startX} ${midY} ${endX} ${midY} ${endX} ${endY}`)
    })
  }

  panel.dataset.symbolVertical = ''
  const observer = new ResizeObserver(positionWires)
  for (const element of [panel, matrix, prompt]) observer.observe(element)
  positionWires()

  gsap.set(wires, { visibility: 'hidden', attr: { 'stroke-dashoffset': 1 } })
  const timeline = gsap.timeline({
    onUpdate: requestGlassDraw,
    scrollTrigger: { trigger: prompt, start: 'top 96%', end: 'top 60%', scrub: true }
  })
  wires.forEach((wire, index) => {
    const start = index * 0.09
    timeline.set(wire, { visibility: 'visible' }, start)
      .to(wire, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'sine.inOut' }, start)
  })

  return () => {
    resetPrompt()
    resetGrid()
    observer.disconnect()
    delete panel.dataset.symbolVertical
  }
}

export function animateAppleSymbols(panel, requestGlassDraw) {
  const matrix = panel.querySelector('[data-symbol-matrix]')
  const icons = Array.from(panel.querySelector('[data-symbol-grid]').children)
  const prompt = panel.querySelector('[data-symbol-prompt]')
  const typing = panel.querySelector('[data-symbol-typing]')
  const title = panel.querySelector('[data-implementation-title]')
  const device = panel.querySelector('[data-symbol-device]')
  const readout = panel.querySelector('[data-symbol-coordinate]')
  const rowLines = panel.querySelectorAll('[data-row-line]')
  const columnLines = panel.querySelectorAll('[data-column-line]')
  const rowLabels = panel.querySelectorAll('[data-row-label]')
  const columnLabels = panel.querySelectorAll('[data-column-label]')
  const wires = panel.querySelectorAll('[data-prompt-wire]')
  const layoutParts = device.querySelectorAll('[data-layout-part]')
  const slots = layoutParts.length ? [] : Object.entries(placements).map(([part, cell]) => {
    const element = device.querySelector(`[data-phone-slot="${part}"]`)
    return {
      element,
      cell,
      placeholder: element.querySelector('[data-phone-placeholder]'),
      glyph: element.querySelector('[data-phone-glyph]'),
      progress: { frame: 0 }
    }
  })
  const typingProgress = { length: 0 }
  const rollFrames = 22

  typing.textContent = ''
  gsap.set([prompt, device, ...icons, ...rowLines, ...columnLines, ...rowLabels, ...columnLabels], { opacity: 0 })
  if (title) gsap.set(title, { opacity: 0 })
  panel.dataset.symbolMotion = ''
  if (slots.length) {
    gsap.set(slots.map(slot => slot.glyph), { opacity: 0 })
    gsap.set(slots.map(slot => slot.placeholder), { opacity: 1 })
  }
  if (layoutParts.length) gsap.set(layoutParts, { opacity: 0 })
  gsap.set(wires, { visibility: 'hidden', attr: { 'stroke-dashoffset': 1 } })

  const positionLines = () => {
    placeScanSegments(rowLines, icons, true)
    placeScanSegments(columnLines, icons, false)
    connectRowsToPrompt(panel, matrix, prompt, rowLines, wires)
  }
  const lineObserver = new ResizeObserver(positionLines)
  for (const element of [panel, matrix, prompt]) lineObserver.observe(element)
  positionLines()

  function renderText() {
    const text = promptText.slice(0, typingProgress.length)
    if (typing.textContent !== text) typing.textContent = text

    let code = '—'
    slots.forEach(({ cell, placeholder, progress }) => {
      const frame = progress.frame
      let value = '?'
      if (frame >= rollFrames) {
        value = coordinate(cell)
        code = value
      } else if (frame > 0) {
        value = String((Math.imul(frame + 17, cell * 22 + 11) ^ (frame << 3)) % 100).padStart(2, '0')
      }
      if (placeholder.textContent !== value) placeholder.textContent = value
    })
    if (readout && readout.textContent !== code) readout.textContent = code
    requestGlassDraw()
  }

  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: renderText })
  if (title) {
    timeline.to(title, { opacity: 1, duration: .28, ease: 'power2.out' }, .16)
      .to(title, { opacity: 0, duration: .3, ease: 'power2.in' }, .78)
  }
  timeline.fromTo(icons, { y: 42, opacity: 0 }, {
    y: 0,
    opacity: 1,
    duration: 0.55,
    ease: 'power2.out',
    stagger: { grid: [4, 4], from: 'start', amount: 0.85 }
  }, title ? 1.18 : .14)
    .to(matrix, {
      x: () => matrixInset(rowLines) - matrix.offsetLeft,
      y: () => {
        const center = parseFloat(getComputedStyle(panel).getPropertyValue('--matrix-center')) / 100
        return panel.clientHeight * center - matrix.offsetTop - matrix.offsetHeight / 2
      },
      duration: 0.82,
      ease: 'power2.inOut'
    }, '+=0.16')
    .to(prompt, { opacity: 1, duration: 0.32, ease: 'power2.out' }, '+=0.15')
    .to(typingProgress, { length: promptText.length, duration: 1.05, snap: { length: 1 } }, '-=0.06')

  addScans(timeline, rowLines, rowLabels, icons, true)
  addScans(timeline, columnLines, columnLabels, icons, false)
  timeline.to(device, { opacity: 1, duration: 0.46, ease: 'power2.out' }, '+=0.18')
  if (slots.length) {
    timeline.fromTo(slots.map(slot => slot.element), { y: 6, scale: 0.85, opacity: 0 }, {
      y: 0, scale: 1, opacity: 1, duration: 0.32, ease: 'power2.out', stagger: 0.065
    }, '-=0.1')
  }

  const connectStart = timeline.duration() + 0.2
  timeline.to(rowLines, { opacity: 1, duration: 0.3 }, connectStart)
  wires.forEach((wire, index) => {
    const start = connectStart + index * 0.12
    timeline.set(wire, { visibility: 'visible' }, start)
      .to(wire, { attr: { 'stroke-dashoffset': 0 }, duration: 0.9, ease: 'sine.inOut' }, start)
  })

  if (layoutParts.length) {
    timeline.fromTo(layoutParts, { y: 12, scaleY: 0.75 }, {
      y: 0, scaleY: 1, opacity: 1, duration: 0.55, stagger: 0.31, ease: 'power2.out'
    }, '+=0.18')
  }

  if (slots.length) {
    timeline.to(matrix.querySelectorAll('[data-symbol-reel]'), {
      yPercent: -100 * (reelSteps.length - 1),
      duration: 1.15,
      stagger: 0.025,
      ease: 'power3.out'
    }, '+=0.12')
  }

  const rollStart = timeline.duration() + 0.2
  slots.forEach(({ cell, placeholder, glyph, progress }, index) => {
    const start = rollStart + index * 0.55
    const duration = 1.5
    timeline.to(progress, { frame: rollFrames, duration, ease: 'power2.out', snap: { frame: 1 } }, start)
      .to(icons[cell].firstElementChild, {
        scale: 1.14, yoyo: true, repeat: 1, duration: 0.16, ease: 'sine.inOut'
      }, start + duration)
      .to(placeholder, { opacity: 0, duration: 0.2 }, start + duration + 0.36)
      .to(glyph, { opacity: 1, duration: 0.25 }, '<')
      .to(glyph.firstElementChild, {
        yPercent: -100 * (reelSteps.length - 1),
        duration: 0.82,
        ease: 'power3.out'
      }, '<')
  })

  timeline.to({ progress: 0 }, { progress: 1, duration: 0.75 })
  renderText()

  return {
    timeline,
    cleanup() {
      lineObserver.disconnect()
      delete panel.dataset.symbolMotion
      typing.textContent = ''
      if (readout) readout.textContent = coordinate(placements.send)
      slots.forEach(({ placeholder }) => { placeholder.textContent = '?' })
      requestGlassDraw()
    }
  }
}

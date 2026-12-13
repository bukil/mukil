import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  FiBell, FiChevronRight, FiCommand, FiGrid, FiLayers, FiSearch,
  FiSliders, FiSun, FiToggleLeft, FiType, FiMousePointer, FiEye
} from 'react-icons/fi'
import styles from '../styles/AppleDesignGallery.module.css'

const hig = 'https://developer.apple.com/design/human-interface-guidelines/'
const groups = ['All', 'Foundations', 'Controls', 'Patterns']
const exhibits = [
  { name: 'Symbols', group: 'Foundations', icon: FiCommand, material: 'silver', href: 'sf-symbols', description: 'Compare a small set of web glyphs at different sizes.', demo: 'symbols', wide: true },
  { name: 'Typography', group: 'Foundations', icon: FiType, material: 'pearl', href: 'typography', description: 'Explore how size changes the hierarchy of a system type sample.', demo: 'type' },
  { name: 'Color', group: 'Foundations', icon: FiSun, material: 'amber', href: 'color', description: 'Preview a few accent colors against a neutral surface.', demo: 'color' },
  { name: 'Materials', group: 'Foundations', icon: FiLayers, material: 'lilac', href: 'materials', description: 'Compare a solid surface with a translucent layer.', demo: 'material' },
  { name: 'Buttons', group: 'Controls', icon: FiMousePointer, material: 'blue', href: 'buttons', description: 'Try a labeled action with a clear pressed state.', demo: 'button' },
  { name: 'Toggles', group: 'Controls', icon: FiToggleLeft, material: 'mint', href: 'toggles', description: 'Switch an example preference on and off.', demo: 'toggle', wide: true },
  { name: 'Sliders', group: 'Controls', icon: FiSliders, material: 'silver', href: 'sliders', description: 'Adjust a continuous value and read its current level.', demo: 'slider' },
  { name: 'Search', group: 'Patterns', icon: FiSearch, material: 'pearl', href: 'search-fields', description: 'Search the labels in this gallery.', demo: 'search' },
  { name: 'Navigation', group: 'Patterns', icon: FiChevronRight, material: 'lilac', href: 'navigation-and-search', description: 'Switch between two destinations in a compact navigation control.', demo: 'navigation' },
  { name: 'Feedback', group: 'Patterns', icon: FiBell, material: 'amber', href: 'feedback', description: 'Trigger an inline confirmation for an example action.', demo: 'feedback' },
  { name: 'Layout', group: 'Foundations', icon: FiGrid, material: 'mint', href: 'layout', description: 'Compare a one-column layout with a two-column layout.', demo: 'layout' },
  { name: 'Accessibility', group: 'Foundations', icon: FiEye, material: 'blue', href: 'accessibility', description: 'Compare two contrast treatments for the same label.', demo: 'contrast' }
]

function Demo({ type }) {
  const [value, setValue] = useState(type === 'color' ? 0 : 50)
  const [enabled, setEnabled] = useState(false)
  const [query, setQuery] = useState('')
  if (type === 'type' || type === 'symbols' || type === 'slider') {
    return (
      <div className={styles.demo}>
        <label>{type === 'slider' ? 'Level' : 'Size'} <input type="range" min={type === 'slider' ? 0 : 16} max={type === 'slider' ? 100 : 72} value={value} onChange={event => setValue(Number(event.target.value))} /></label>
        {type === 'slider' ? <output>{value}%</output> : (
          <div className={styles.sample} style={{ fontSize: value }}>
            {type === 'symbols' ? <><FiCommand /><FiSearch /><FiBell /></> : 'Design system'}
          </div>
        )}
      </div>
    )
  }

  if (type === 'search') {
    const matches = exhibits.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()))
    return (
      <div className={styles.demo}>
        <label>Find a pattern <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <output>{query ? matches.map(({ name }) => name).join(', ') || 'No matches' : 'Search by name'}</output>
      </div>
    )
  }

  if (type === 'color') {
    const colors = ['#396bd9', '#2e8765', '#9762b0', '#b9553c']
    return (
      <div className={styles.demo}>
        <label>Accent <select onChange={event => setValue(Number(event.target.value))}>
          {['Blue', 'Green', 'Violet', 'Terracotta'].map((color, i) => <option value={i} key={color}>{color}</option>)}
        </select></label>
        <div className={styles.swatch} style={{ backgroundColor: colors[value] || colors[0] }} />
      </div>
    )
  }

  if (type === 'button' || type === 'feedback') {
    return (
      <div className={styles.demo}>
        <button type="button" onClick={() => setEnabled(true)}>
          {type === 'button' ? 'Try action' : 'Save example'}
        </button>
        <output aria-live="polite">{enabled && (type === 'button' ? 'Action completed' : 'Example saved')}</output>
      </div>
    )
  }

  const labels = {
    toggle: ['Off', 'On'],
    material: ['Solid', 'Translucent'],
    navigation: ['Library', 'Favorites'],
    layout: ['Stack', 'Grid'],
    contrast: ['Standard', 'High contrast']
  }
  return (
    <div className={styles.demo}>
      <label><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} /> {labels[type][1]}</label>
      <output
        className={styles.result}
        data-mode={type}
        data-enabled={enabled}
      >
        {type === 'layout' ? <><span>First item</span><span>Second item</span></> : labels[type][Number(enabled)]}
      </output>
    </div>
  )
}

export default function AppleDesignGallery() {
  const [group, setGroup] = useState('All')
  const [active, setActive] = useState(null)
  const dialog = useRef(null)
  const visible = group === 'All' ? exhibits : exhibits.filter(item => item.group === group)

  return (
    <section className={styles.gallery} id="design-gallery" aria-labelledby="design-gallery-heading">
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 id="design-gallery-heading">Explore the system</h2>
          <div className={styles.filters} aria-label="Filter design exhibits" role="group">
            {groups.map(name => (
              <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)}>{name}</button>
            ))}
          </div>
        </div>
        <ul className={styles.wall}>
          {visible.map(item => (
            <li key={item.name} className={styles.tile} data-wide={item.wide || undefined}>
              <button type="button" aria-haspopup="dialog" data-material={item.material} onClick={() => {
                flushSync(() => setActive(item))
                dialog.current.showModal()
              }}>
                <item.icon className={styles.symbol} aria-hidden="true" />
                <span>{item.name}</span>
                <span className={styles.arrow} aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="design-exhibit-title">
        {active && (
          <>
            <form method="dialog"><button type="submit" className={styles.close} aria-label="Close exhibit">×</button></form>
            <h3 id="design-exhibit-title">{active.name}</h3>
            <p>{active.description}</p>
            <Demo key={active.demo} type={active.demo} />
            <a href={hig + active.href} target="_blank" rel="noreferrer">Apple guidelines ↗</a>
          </>
        )}
      </dialog>
    </section>
  )
}

// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'

// Static recipe evidence only: no layout, pixel capture, pointer hit testing or AT.
// # | input trace | faulty recipe distinguished
// 1 | alpha composite -> sRGB luminance -> known reference ratios | ignoring alpha/gamma
// 2 | actual input border on both themes' three backplates | decorative 10/12% border reused as a control edge
// 3 | source tokens -> shipped theme CSS + two Studio families | stale derived tokens / old split typography
// 4 | controls and size modifiers in both themes | 12px uppercase / excessive tracking remains on controls
// 5 | all interactive boxes and compact variants | missing 44px minimum / small variant shrinks the target
// 6 | enabled text + placeholder opacity on theme backplates | faint text fails 4.5:1 after compositing
// 7 | focus + error + disabled declarations | focus removed in error state / disabled cue removed
// 8 | reduced-motion media rules | nonessential CSS transitions remain in reduce mode
// 9 | button inversion / Switch track-knob inversion | simultaneous foreground/background fade crosses 1:1 midpoint
// 10 | Studio geometry | old square controls / unbound shape or panel shadow tokens
const root = process.env.WINERY_RECIPES_ROOT ? `${process.env.WINERY_RECIPES_ROOT.replace(/\/$/, '')}/` : fileURLToPath(new URL('../', import.meta.url))
const css = (name) => postcss.parse(readFileSync(`${root}components/css/${name}.css`, 'utf8'))
const themeCss = postcss.parse(readFileSync(`${root}tokens/dist/wineryui.css`, 'utf8'))
const themes = Object.fromEntries(['editorial', 'dark-console'].map((theme) => {
  const vars = {}
  themeCss.walkRules(`[data-winery-theme="${theme}"]`, (rule) => rule.walkDecls((decl) => { vars[decl.prop] = decl.value }))
  return [theme, vars]
}))
function declarations(tree, selector, reduced = false) {
  const result = {}
  tree.walkRules((rule) => {
    if (!rule.selector.split(',').map((part) => part.trim()).includes(selector)) return
    let parent = rule.parent, media = false
    while (parent) {
      if (parent.type === 'atrule' && parent.name === 'media') media = parent.params.includes('prefers-reduced-motion: reduce') ? 'reduce' : 'other'
      parent = parent.parent
    }
    if (reduced ? media !== 'reduce' : media) return
    rule.walkDecls((decl) => { result[decl.prop] = decl.value })
  })
  return result
}
function resolve(value, vars) {
  if (value === undefined) throw new Error('Missing CSS declaration')
  for (let count = 0; value.includes('var(') && count < 10; count++) {
    value = value.replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g, (_match, key, fallback) => {
      if (vars[key] === undefined && fallback === undefined) throw new Error(`Unresolved token ${key}`)
      return vars[key] ?? fallback
    })
  }
  if (value.includes('var(')) throw new Error(`Unresolved value: ${value}`)
  return value
}
function color(value) {
  if (/^#[\da-f]{6}$/i.test(value)) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1)
  const rgba = value.match(/^rgba?\(([^)]+)\)$/)
  if (rgba) { const values = rgba[1].split(',').map(Number); return values.length === 3 ? [...values, 1] : values }
  throw new Error(`Unsupported color: ${value}`)
}
function composite(foreground, background) {
  return foreground.slice(0, 3).map((channel, i) => channel * foreground[3] + background[i] * (1 - foreground[3])).concat(1)
}
function luminance(rgba) {
  return rgba.slice(0, 3).map((channel) => {
    const srgb = channel / 255
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
  }).reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0)
}
function contrast(foreground, background) {
  const bg = color(background)
  const levels = [luminance(composite(color(foreground), bg)), luminance(bg)].sort((a, b) => a - b)
  return (levels[1] + 0.05) / (levels[0] + 0.05)
}
const backplates = ['--winery-bg', '--winery-surface', '--winery-surface-alt']
const coreNames = ['button', 'text-field', 'switch', 'modal', 'tabs']
const controlText = [
  ['button', '.wui-btn'], ['text-field', '.wui-text-field__label'],
  ['text-field', '.wui-text-field__input'], ['switch', '.wui-switch__label'],
  ['tabs', '.wui-tabs__tab'], ['modal', '.wui-modal__close'],
]
const targets = [
  ['button', '.wui-btn'], ['text-field', '.wui-text-field__input'],
  ['switch', '.wui-switch'], ['modal', '.wui-modal__close'], ['tabs', '.wui-tabs__tab'],
]
function pixels(value, vars) {
  const resolved = resolve(value, vars)
  const px = resolved.match(/^([\d.]+)px$/)
  if (px) return Number(px[1])
  const calc = resolved.match(/^calc\(\s*([\d.]+)px\s*\*\s*([\d.]+)\s*\)$/)
  if (calc) return Number(calc[1]) * Number(calc[2])
  if (resolved === '0') return 0
  throw new Error(`Unsupported length: ${resolved}`)
}
function foregroundWithOpacity(decls, vars) {
  const rgba = color(resolve(decls.color, vars))
  rgba[3] *= Number(decls.opacity ?? 1)
  return `rgba(${rgba.join(',')})`
}
function bodyText(file, selector, modifier) {
  const tree = css(file)
  return { ...declarations(tree, selector), ...(modifier ? declarations(tree, modifier) : {}) }
}

describe('five-core static CSS recipes', () => {
  it('calculates alpha-composited contrast before comparing unrounded thresholds', () => {
    expect(contrast('#000000', '#ffffff')).toBe(21)
    expect(contrast('#ffffff', '#ffffff')).toBe(1)
    expect(composite(color('rgba(0,0,0,0.5)'), color('#ffffff'))).toEqual([127.5, 127.5, 127.5, 1])
    expect(contrast('rgba(0,0,0,0.5)', '#ffffff')).toBeCloseTo(3.976653, 6)
  })

  it('keeps the default input boundary at least 3:1 on every supported backplate', () => {
    const border = declarations(css('text-field'), '.wui-text-field__input').border
    const rows = []
    for (const [theme, vars] of Object.entries(themes)) {
      const foreground = resolve(border.replace(/^\S+\s+solid\s+/, ''), vars)
      for (const backplate of backplates) {
        const ratio = contrast(foreground, vars[backplate])
        rows.push({ theme, backplate, foreground, ratio })
        expect.soft(ratio, `${theme} input boundary over ${backplate}`).toBeGreaterThanOrEqual(3)
      }
    }
    console.info('INPUT_BOUNDARY_CONTRAST', JSON.stringify(rows))
  })

  it('uses shipped tokens matching sources with a unified Studio sans-serif family', () => {
    const base = JSON.parse(readFileSync(`${root}tokens/base.json`, 'utf8'))
    const sourceValue = (value) => typeof value === 'string' && value.startsWith('{')
      ? value.slice(1, -1).split('.').reduce((node, key) => node[key], base) : value
    for (const [theme, vars] of Object.entries(themes)) {
      const source = JSON.parse(readFileSync(`${root}tokens/themes/${theme}.json`, 'utf8')).semantic
      for (const [key, value] of Object.entries(source.color)) expect(vars[`--winery-${key}`]).toBe(sourceValue(value))
      expect(vars['--winery-text-body-lg-size']).toBe(sourceValue(source.typography['body-lg'].size))
      expect(vars['--winery-layout-base-unit']).toBe(sourceValue(source.spacing['base-unit']))
      expect(vars['--winery-font-display']).toBe(vars['--winery-font-body'])
      expect(vars['--winery-font-body']).toContain('system-ui')
      expect(vars['--winery-text-label-tracking']).toBe(source.typography.label.tracking)
    }
    const label = declarations(css('section-label'), '.wui-section-label')
    expect(label['letter-spacing']).toBe('var(--winery-text-label-tracking)')
    expect(resolve(label['letter-spacing'], themes.editorial)).toBe('0.02em')
    expect(label['text-transform']).toBe('uppercase')
  })

  it('uses readable body-level control text without editorial uppercase tracking', () => {
    const rows = [...controlText.map(([file, selector]) => [file, selector]),
      ['button', '.wui-btn', '.wui-btn--small'], ['button', '.wui-btn', '.wui-btn--large']]
    for (const [file, selector, modifier] of rows) {
      const decls = bodyText(file, selector, modifier)
      for (const [theme, vars] of Object.entries(themes)) {
        expect.soft(pixels(decls['font-size'], vars), `${theme} ${modifier ?? selector} font-size`).toBeGreaterThanOrEqual(16)
        expect.soft(Number(resolve(decls['line-height'], vars)), `${selector} line-height`).toBeGreaterThanOrEqual(1.4)
        expect.soft(resolve(decls['letter-spacing'], vars), `${selector} tracking`).toBe('0')
        expect.soft(decls['text-transform'], `${selector} case`).toBe('none')
      }
    }
    // Dialog titles use the compact Studio subheading; this is a declaration, not a pixel observation.
    expect(declarations(css('modal'), '.wui-modal__title')['font-size']).toBe('var(--winery-text-subheading-size)')
  })

  it('declares 44px hit boxes including Switch labels and compact control variants', () => {
    const rows = [...targets,
      ['button', '.wui-btn', '.wui-btn--small'], ['switch', '.wui-switch', '.wui-switch--small']]
    for (const [file, selector, modifier] of rows) {
      const decls = bodyText(file, selector, modifier)
      for (const [theme, vars] of Object.entries(themes)) {
        for (const property of ['min-height', 'min-width']) {
          expect.soft(pixels(decls[property] ?? '0', vars), `${theme} ${modifier ?? selector} ${property}`).toBeGreaterThanOrEqual(44)
        }
      }
      expect.soft(decls['box-sizing'], `${selector} box model`).toBe('border-box')
    }
  })

  it('keeps enabled text and explicitly resolved placeholder text at least 4.5:1', () => {
    const normal = [
      ['text-field', '.wui-text-field__label'], ['text-field', '.wui-text-field__input'],
      ['text-field', '.wui-text-field__hint'], ['text-field', '.wui-text-field__error'],
      ['text-field', '.wui-text-field__input::placeholder'], ['switch', '.wui-switch__label'],
      ['tabs', '.wui-tabs__tab'], ['tabs', '.wui-tabs__tab--active'], ['tabs', '.wui-tabs__panel'],
      ['button', '.wui-btn--outline'],
    ]
    const rows = []
    for (const [theme, vars] of Object.entries(themes)) {
      for (const [file, selector] of normal) {
        const fg = foregroundWithOpacity(declarations(css(file), selector), vars)
        for (const backplate of backplates) {
          const ratio = contrast(fg, vars[backplate])
          rows.push({ theme, selector, backplate, ratio })
          expect.soft(ratio, `${theme} ${selector} over ${backplate}`).toBeGreaterThanOrEqual(4.5)
        }
      }
      for (const selector of ['.wui-modal__title', '.wui-modal__body', '.wui-modal__close']) {
        const fg = foregroundWithOpacity(declarations(css('modal'), selector), vars)
        expect.soft(contrast(fg, vars['--winery-surface']), `${theme} ${selector}`).toBeGreaterThanOrEqual(4.5)
      }
      for (const selector of ['.wui-btn--solid', '.wui-btn--solid:hover:not(:disabled)', '.wui-btn--outline:hover:not(:disabled)']) {
        const baseSelector = selector.startsWith('.wui-btn--outline') ? '.wui-btn--outline' : '.wui-btn--solid'
        const decls = { ...declarations(css('button'), baseSelector), ...declarations(css('button'), selector) }
        const multiplier = Number(decls.filter?.match(/^brightness\(([\d.]+)\)$/)?.[1] ?? 1)
        const filtered = value => `rgba(${color(resolve(value, vars)).map((channel, i) => i < 3 ? Math.min(255, channel * multiplier) : channel).join(',')})`
        expect.soft(contrast(filtered(decls.color), filtered(decls.background)), `${theme} ${selector}`).toBeGreaterThanOrEqual(4.5)
      }
    }
    console.info('ENABLED_TEXT_MINIMUM', Math.min(...rows.map((row) => row.ratio)))
    // UA opacity must not silently multiply an already translucent placeholder.
    expect(declarations(css('text-field'), '.wui-text-field__input::placeholder').opacity).toBeDefined()
  })

  it('retains independent focus, error and disabled cues without opacity on enabled controls', () => {
    const focus = [
      ['button', '.wui-btn:focus-visible'], ['text-field', '.wui-text-field__input:focus-visible'],
      ['switch', '.wui-switch__input:focus-visible + .wui-switch__track'],
      ['modal', '.wui-modal__close:focus-visible'], ['tabs', '.wui-tabs__tab:focus-visible'],
    ]
    for (const [file, selector] of focus) {
      const decls = declarations(css(file), selector)
      expect(decls.outline).toMatch(/^2px solid /)
      expect(decls['outline-offset']).toBe('2px')
      for (const vars of Object.values(themes)) {
        const fg = resolve(decls.outline.replace(/^2px solid /, ''), vars)
        for (const bg of backplates) expect(contrast(fg, vars[bg])).toBeGreaterThanOrEqual(3)
      }
    }
    const error = declarations(css('text-field'), '.wui-text-field--error .wui-text-field__input:focus')
    expect(error['border-color']).toBe('var(--winery-danger)')
    expect(error.outline).toBeUndefined()
    expect(declarations(css('text-field'), '.wui-text-field__error').color).toBe('var(--winery-danger)')
    for (const [file, selector] of targets) expect(Number(declarations(css(file), selector).opacity ?? 1)).toBe(1)
    for (const [file, selector] of [['button', '.wui-btn:disabled'], ['switch', '.wui-switch--disabled'], ['tabs', '.wui-tabs__tab:disabled']]) {
      const decls = declarations(css(file), selector)
      expect(decls.cursor).toBe('not-allowed')
      expect(Number(decls.opacity)).toBeLessThanOrEqual(0.6)
    }
    expect(declarations(css('text-field'), '.wui-text-field__input:disabled').cursor).toBe('not-allowed')
    expect(Number(declarations(css('text-field'), '.wui-text-field--disabled').opacity)).toBeLessThanOrEqual(0.6)
  })

  it('switches off every recipe transition in prefers-reduced-motion rules', () => {
    const animated = [
      ['button', '.wui-btn'], ['text-field', '.wui-text-field__input'],
      ['switch', '.wui-switch__track'], ['switch', '.wui-switch__knob'],
      ['modal', '.wui-modal__close'], ['tabs', '.wui-tabs__tab'],
    ]
    for (const [file, selector] of animated) expect(declarations(css(file), selector, true).transition).toBe('none')
    for (const selector of ['.wui-modal', '.wui-modal__dialog']) {
      expect(declarations(css('modal'), selector).animation ?? 'none').toBe('none')
      expect(declarations(css('modal'), selector, true).animation).toBe('none')
    }
  })

  it('does not interpolate inverted button or Switch colors through an equal-color midpoint', () => {
    for (const vars of Object.values(themes)) {
      const ink = color(vars['--winery-text']), paper = color(vars['--winery-accent-contrast'])
      const midpoint = `rgb(${ink.slice(0, 3).map((channel, i) => (channel + paper[i]) / 2).join(',')})`
      expect(contrast(midpoint, midpoint)).toBe(1)
    }
    expect(declarations(css('button'), '.wui-btn').transition).toBe('none')
    // On the default backplate, an interpolating transparent->text Switch track
    // equals its text->accent-contrast knob at the same midpoint.
    expect(declarations(css('switch'), '.wui-switch__track').transition).toBe('none')
    expect(declarations(css('switch'), '.wui-switch__knob').transition).not.toMatch(/background|color/)
  })

  it('uses shared Studio shape tokens and bounded panel shadows without gradients', () => {
    // Authority: this round replaces the old square/no-shadow design, not component APIs.
    for (const [file, selector, token] of [['button', '.wui-btn', 'control'], ['text-field', '.wui-text-field__input', 'input'], ['modal', '.wui-modal__dialog', 'card'], ['tabs', '.wui-tabs__tab', 'control']]) {
      const radius = declarations(css(file), selector)['border-radius']
      expect(radius).toBe(`var(--winery-radius-${token})`)
      for (const vars of Object.values(themes)) expect.soft(pixels(radius, vars), `${file} radius`).toBe(token === 'card' ? 12 : 8)
    }
    const track = declarations(css('switch'), '.wui-switch__track')
    expect([track.width, track.height, track['border-radius']]).toEqual(['44px', '26px', '999px'])
    const knob = declarations(css('switch'), '.wui-switch__knob')
    expect([knob.width, knob.height, knob['border-radius']]).toEqual(['18px', '18px', '50%'])
    expect(declarations(css('modal'), '.wui-modal__dialog')['box-shadow']).toBe('var(--winery-shadow-overlay)')
    expect(declarations(css('tabs'), '.wui-tabs__tab--active')['box-shadow']).toBe('var(--winery-shadow-card)')
    for (const file of coreNames) css(file).walkDecls((decl) => {
      if (decl.prop === 'box-shadow') expect(decl.value).toMatch(/^var\(--winery-shadow-(?:card|overlay)\)$/)
      expect(decl.value).not.toMatch(/gradient\(/)
    })
  })
})

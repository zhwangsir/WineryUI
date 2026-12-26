import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Static recipe guards, not pixel/contrast proofs. Browser evidence: cycle2/.
// # | Input trace | Unique regression
// 1 | Switch light -> dark | Palette interpolates while backdrop changes immediately.
// 2 | Read component -> API section | Theme heading token makes subordinate API larger.
function rule(file, selector) {
  const css = readFileSync(resolve(process.cwd(), file), 'utf8');
  const start = css.indexOf(`${selector} {`);
  return start < 0 ? '' : css.slice(start, css.indexOf('}', start) + 1);
}
describe('visual review recipe guards', () => {
  it('changes sidebar navigation and theme controls atomically with the palette', () => {
    for (const selector of ['.wui-sidebar__link', '.wui-sidebar__cat-link', '.wui-sidebar__theme-icon']) {
      expect(rule('showcase/src/sidebar.css', selector)).toMatch(/transition:\s*none;/);
    }
  });
  it('keeps API subheadings in the body hierarchy rather than the display scale', () => {
    const api = rule('showcase/src/core-docs.css', '.core-docs .docs__subtitle');
    expect(api).toContain('font-family: var(--winery-font-body)');
    expect(api).toContain('font-size: calc(var(--winery-text-body-lg-size) * 1.25)');
  });
});

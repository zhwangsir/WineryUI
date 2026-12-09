# Contributing to WineryUI

## Getting Started

1. Fork the repository
2. Clone your fork
3. Install dependencies: `npm install`
4. Build tokens: `npm run build:tokens`
5. Start dev server: `npm run dev`

## Component Guidelines

### Design Principles
- **Token-driven**: All colors, spacing, typography come from design tokens
- **Zero-radius**: All components use 90-degree corners
- **Editorial aesthetic**: Magazine-style layout with generous whitespace
- **Accessibility**: WCAG 2.1 AA compliance minimum

### File Structure
```
components/
├── react/     # React components (.jsx)
├── vue/       # Vue SFC components (.vue)
├── flutter/   # Flutter components (.dart)
├── vanilla/   # Vanilla JS components
└── css/       # Shared CSS (token-driven)
```

### Component Checklist
- [ ] Token-driven (no hardcoded colors/sizes)
- [ ] Accessible (ARIA attributes, keyboard navigation)
- [ ] Responsive (mobile-first)
- [ ] Dark mode support
- [ ] Reduced motion support
- [ ] Print styles
- [ ] High contrast support

## Code Style

- Use TypeScript for new components
- Follow existing naming conventions
- Add JSDoc comments for props
- Include usage examples in manifest

## Testing

- Visual regression testing with Playwright
- Accessibility testing with axe-core
- Cross-browser testing (Chrome, Firefox, Safari)

## Commit Messages

- Use conventional commits: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`
- Keep the first line under 72 characters
- Reference issue numbers when applicable

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Update the manifest if adding a new component
4. Run `npm run build` to verify
5. Submit a PR with a clear description

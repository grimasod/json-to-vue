# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2026-12-23

### Fixed
- Omit empty `default` slot when a component only receives named slots or `children: []`, preserving Vue fallback slot content and `v-if="$slots.default"` checks.
- Skip boolean entries and render numeric entries (`0`, `42`, etc.) as text nodes instead of empty `<div></div>` elements (at top level and inside slots).
- Avoid passing empty `[]` children to void HTML elements (e.g., `<img>`, `<br>`).
- Append multiple siblings targeting the same named slot instead of overwriting earlier ones.
- README fixes: SSR-safe `useJsonToVue()` placement inside `setup()`, dynamic import naming/null guard, and GitHub `CHANGELOG.md` link for npmjs.com.

## [2.0.0] - 2026-12-22

### Breaking Changes
- **Scoped `localComponents` per `useJsonToVue()` instance:** `registerComponents()` no longer mutates a module-level singleton shared across all instances, preventing cross-instance leakage and making the composable SSR-safe. Register local components on the same `useJsonToVue()` instance whose `generate()` function you call.
- **`vue` moved to `peerDependencies` (`^3.3.0`):** prevents duplicate Vue runtime instances in consuming apps.
- **Minimum Node.js version:** `^20.19.0 || >=22.12.0` (aligned with Vite 8).

### Added
- Full TypeScript rewrite (`lib/*.ts`) with strict compiler settings (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`).
- Exported TypeScript types (`JsonNode`, `JsonElementNode`, `JsonComponentNode`, `JsonContent`, `ComponentMap`, `ComponentName`, `JsonElementAttributes`, `JsonToVueChildren`, `JsonToVueSlots`, `GenerateJsonToVue`, `UseJsonToVueReturn`) and generic `useJsonToVue<TComponents>()` inference.
- Separate ESM (`.d.ts`) and CJS (`.d.cts`) declaration exports and `"sideEffects": false` for clean bundler tree-shaking.
- Vitest + Vue Test Utils unit and type-level test suite.
- ESLint 10 flat config (JS, TypeScript, Vue), Dependabot, GitHub Actions CI (Node 22/24/26), `prepublishOnly` guard, and tag-triggered release workflow with npm provenance.

### Fixed
- Corrected `JsonToVue`'s `content` prop declaration from `Object` to `Array` (eliminates Vue dev prop-type warnings).
- Guarded `generate()` against `null`/`undefined` entries and plain string children inside component slots.
- Fixed case-sensitive import path in the demo app (`src/App.vue`).
- Disabled `copyPublicDir` in Vite library build so `public/` assets are no longer copied into published `dist/`.

### Changed
- Migrated package manager from Yarn v1 to `pnpm` (`pnpm-lock.yaml`).
- Upgraded toolchain to Vite 8, `@vitejs/plugin-vue` 6, and Vue 3.5 (dev).

## [1.0.2] - 2022-09-13
- Initial stable release series updates and README/packaging cleanup.

## [1.0.1] - 2022-09-13
- Documentation and minor release updates.

## [1.0.0] - 2022-09-09
- First stable release with `<JsonToVue>` component and `useJsonToVue()` composable.

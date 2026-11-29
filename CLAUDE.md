# CLAUDE.md

Browser music visualizer: single-page React + TypeScript (Vite) app that draws audio-reactive 2D canvas visuals from a live audio input. No router or state library. Node >= 24.

## Project map

- `src/App.tsx` - holds one long-lived `AudioEngine`; toggles `SetupScreen` (pick input) / `Stage` (full-screen canvas) via `running`
- `src/audio/` - `AudioEngine`, `SpectrumProcessor`, `BeatDetector`, `bands.ts`, `AudioFrame` type in `types.ts`
- `src/components/` - `SetupScreen.tsx`, `Stage.tsx`, `beatIndicator.ts`
- `src/visuals/` - visual plugins, registry in `index.ts`, `palette.ts`
- `src/frameLoop.ts` - rAF loop; `src/settings.ts` - persisted settings
- `scripts/screenshots/` - Puppeteer doc-screenshot generator
- `docs/` - user docs; `TODO.md` - roadmap, known gaps, out-of-scope list

Per frame (one-way): `Stage` rAF loop calls `engine.update(now)` → `AudioEngine` samples a Web Audio `AnalyserNode`, runs `SpectrumProcessor` (auto-gained spectrum, level, bass/mid/treble, onset bands) and `BeatDetector` (onsets, tempo, pulse) → returns an `AudioFrame` → `Stage` passes it to the active visual's `draw(ctx, frame, size)`.

<important if="you need to run commands to build, test, lint, preview, or generate screenshots">

| Command | What it does |
|---|---|
| `npm run dev` | Vite at http://localhost:5173 (audio capture needs `localhost` or HTTPS, not a LAN HTTP address) |
| `npm run build` | `tsc -b && vite build` |
| `npm run preview` | Serve the production build |
| `npm run lint` | oxlint (`.oxlintrc.json`) |
| `npm test` | `node --test "src/**/*.test.ts"` |
| `npm run docs:screenshots` | Regenerate `docs/images/visuals` (Puppeteer); options after `--`: `--only <visual-id>`, `--warmup`, `--format`, `--quality` |

CI (`.github/workflows/ci.yml`) runs lint, test and build on Node 24 and 26; PRs must pass all three.
</important>

<important if="you change package.json, requirements.txt, a Dockerfile or a similar dependency file">

- Run `trivy` on the entire repository and fix what it reports.
- Check what `trivy` can do (filesystem/vulnerability, secret, misconfiguration and license scanning) and use the relevant scanners.
- Assume `trivy` is not installed: run it in a container (Apple Containers, Podman or Docker) with the current working directory mounted. Don't install it on the host.
</important>

<important if="you are adding or modifying imports, or writing TypeScript that runs directly under Node (tests, scripts/screenshots)">
- Use explicit `.ts`/`.tsx` import extensions.
- `erasableSyntaxOnly`: no enums, namespaces or parameter properties.
</important>

<important if="you are writing or modifying tests">
- Tests run directly under Node with no deps. They're excluded from `tsconfig.app.json` and type-checked by `tsconfig.node.json` during build.
- `src/visuals/visuals.test.ts` iterates the `visualizations` registry, so new visuals are covered automatically. It draws on a recording mock 2D context and fails on throws, non-finite values, negative radii, unbalanced `save`/`restore` and `AudioFrame` mutation. If a visual uses a canvas API the mock handles specially, check the mock.
</important>

<important if="you are creating or modifying a visual in src/visuals/">
- `Visualization` (`visuals/types.ts`): `id`, `name`, `create()` returning `draw` plus optional `dispose`. `create()` runs on each selection, so keep per-visual state in the closure.
- Export it from its own file and append it to `visuals/index.ts` (array order = menu order). `eqBars.ts` is the reference.
- The canvas isn't cleared for you.
- The context is pre-scaled for `devicePixelRatio` (`MAX_DPR = 2` in `Stage.tsx`); `size` is CSS pixels, so draw in CSS pixels.
- Use `audio/bands.ts` (`bandSpectrum`, log-spaced resampling) and `visuals/palette.ts` instead of rolling your own.
- Afterwards run `npm run docs:screenshots` (e.g. `-- --only <id>`) and commit the images.
</important>

<important if="you are reading or using AudioFrame data, or changing how the engine fills it">
`AudioFrame` is one reused object; the engine mutates it and its `Float32Array`s every tick. Visuals must only read it, never retain it or its arrays.
</important>

<important if="you are modifying AudioEngine.start/stop, getUserMedia constraints, or the audio graph">
- Input is deliberately raw: echo cancellation, noise suppression and AGC off. The analyser is not connected to `ctx.destination` (would feed the mic back through the speakers). Keep both.
- Async start is guarded by `startToken`: a newer `start()`/`stop()` invalidates an in-flight one, which releases its stream. Preserve this when adding awaits.
</important>

<important if="you are working on audio input loss, device changes, or reconnect behavior">
Input loss goes through `engine.subscribeEnded`. `Stage` shows the "Audio input lost" alert and retries `engine.start` on `devicechange`; `SetupScreen` refreshes its device list the same way.
</important>

<important if="you are working on beat detection, tempo, or BPM">
`BeatDetector` clamps tempo to 70-160 BPM (`MIN_BPM`/`MAX_BPM`), so faster music reads at half tempo; tap tempo and half/double-time keys are the user-facing workaround.
</important>

<important if="you are adding a new persisted setting or touching localStorage">
Persisted settings (input device, visual id, brightness) go through `src/settings.ts`, which guards every `localStorage` access and validates what it reads. Add new ones there.
</important>

<important if="you are working on the screenshot script in scripts/screenshots/">
It starts the app, plays a synthesized track (`demoTrack.ts`) as a fake mic and captures every menu visual. It runs TypeScript directly under Node. First run downloads Chrome (~150 MB); set `PUPPETEER_EXECUTABLE_PATH` to use an installed one.
</important>

<important if="you are adding assets, changing paths, or touching vite.config.ts or deployment">
`vite.config.ts` sets `base: './'` and `deploy.yml` publishes to GitHub Pages, so keep asset paths relative.
</important>

<important if="you are proposing or planning new features">
Check `TODO.md` first. Out of scope: per-visual settings UI, plugin loader UI, WebGL rewrite, video export, MIDI mapping.
</important>

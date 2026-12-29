# Design C rendering checkpoints

Use main on origin. Start with git status -sb and git log -8 --oneline. Compare HEAD with git ls-remote origin refs/heads/main. If a verified checkpoint is ahead, push it before starting another. Inspect any uncommitted work and finish the first unchecked step. Never reset the working tree. Each step includes the rebuilt Olive-Court-C.html. Keep the A and B releases intact.

- [x] Baseline with the open office and recreation basement. Three r170. All three geometry checks and Node suites passed. Inspected basement orbit and plan on macOS.
- [x] 1. Pin r188, verify compatibility and retain a fallback.
- [x] 2. Refine materials and surface detail.
- [x] 3. Bake HDR indirect lighting and light probes.
- [x] 4. Add dynamic SSGI and local reflections.
- [x] 5. Tune shadows, exposure and photographic output.
- [x] 6. Compare matched views and verify device fallbacks.

For each step run python3 check.py, python3 check.py --court, python3 check.py --compact and node --test *.test.mjs from A01. Smoke-test the offline viewer on macOS first. Check git diff --check, commit the step and this log together, push and verify. Windows and mobile remain compatibility targets until tested on hardware.

### Step 1
From A01 run npm ci --prefix render-tools and node build-court.cjs --compact. Set BROWSER to the browser executable and optionally SHOTS to a screenshot directory, then run node render-tools/smoke.cjs. Pass an HTML path to check an earlier release. Baseline 2987233 and r188 both passed in offline Chromium (Brave, macOS arm64). Use git show 2987233:Olive-Court-C.html > /tmp/house-baseline.html from the repository root to recover the previous standalone viewer. Keep generated Three shader whitespace unchanged and check source whitespace in A01. Push with git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main.

### Step 2
Mac offline checks passed on r188. C uses physical fabric and coated timber and marble. Plaster UVs follow wall dimensions. Other designs retain their previous materials.

### Step 3
Run node render-tools/bake.mjs from A01 after geometry or fixture changes. The bake reads resolved C/D JSON from `../designs/` and writes `../assets/lighting/*.json`. The offline bake approximates diffuse transport from visible window, skylight and evening sources with one local bounce. Projected 25 cm floor and ceiling maps plus a middle probe layer store RGB irradiance up to 4 in square-root encoding. Door openings are fixed for the bake. The time slider and evening change the blend. Direct sun stays live. Append ?basic to bypass the baked shader. Mac offline tests now include morning and evening. The Node suite checks bake freshness.

### Step 4
Mac offline test passed through Cinematic convergence. Room probes approximate fixed architecture at 48 × 24 per room. Interactive skips screen-space passes. Realistic and Cinematic sample during motion with depth-aware filtering and accumulate while idle. They do not reproject previous moving frames. Use the lighting quality button to switch.

### Step 5
Mac offline checks passed, including first-person living room, floor cutaways, evening and cinematic refinement. The procedural HDR sky is filtered once and rotated with the sun. Dusk attenuates it. Desktop uses 4096 shadow maps when supported. Cinematic averages four stationary subpixel views. Moving views use built-in multisampling.

## Verification and recovery

Run the following from A01. Use a recent Node.js release, Python 3 and Chrome or a Chromium browser. Set BROWSER to the installed executable if Chrome is unavailable. SHOTS optionally names an output directory.

```sh
npm ci --prefix render-tools
node --test *.test.mjs
python3 check.py
python3 check.py --court
python3 check.py --compact
node build-court.cjs --compact
node render-tools/smoke.cjs
node render-tools/smoke.cjs --touch
node render-tools/smoke.cjs --basic
```

After interruption, inspect git status and the checklist before running anything. Dependencies only need reinstalling after a lockfile change or when missing. The generated atlas is checked in. Only rebake when inputs change. If the pre-push checks fail, inspect the current diff and fix the failing step without reverting earlier commits. Check the verified commit on origin before resuming.

For an older browser or a low-memory device, start with Interactive. Add ?basic to the standalone file URL or &basic to the served ?option=C URL to skip the extra lighting shader and use the original studio environment. A WebGL 2 context is required. For mobile, serve the standalone HTML over HTTP or HTTPS so the browser runs the viewer instead of displaying a file preview.

The Windows target is current Chrome or Edge with WebGL 2. The mobile targets are WebGL 2 Safari and Chrome. Touch starts with reduced pixel budgets. Missing floating-point render support skips environment prefiltering. Browser smoke tests on macOS do not establish native Safari, Windows, Android or iOS performance.

### Matched living room view

[Before](render-tools/comparison/before.jpg) and [after](render-tools/comparison/after.jpg) show the same camera at 16:00. The new view has softer highlight transitions on the plaster, lighter shadowed furniture and a more subdued palette. The stylized vegetation and furniture geometry remain visible.

### Step 6
All six steps complete. Matched baseline and final views in offline Brave on macOS arm64. Desktop orbit, plan, first person, person, house, solar, evening and quality checks passed. Verified basic mode and simulated touch at 390 × 844 and 844 × 390, including the corrected framing. Standalone A and B match baseline. Native Windows and mobile device checks and GPU frame-rate measurements remain unverified.

### Step 7
Press P for local metrics. Offline trace export and smoke checks passed on Apple M3 Max with Brave Metal. Two runs produced 16 new programs on first House to Person and zero on repeat. One first switch took 3081 ms, including 2956 ms in the scene render. Use node render-tools/trace.cjs to retest.

### Step 8
With inactive point-light slots held at zero intensity, first House to Person created zero new programs in three Mac runs. GPU fence completion was observed at 48.1, 46.6 and 46.8 ms in offline Brave on M3 Max at 1440 × 900. Startup was about 950 ms on these runs. Run the trace test to guard against a shader variant spike. Normal, touch and basic smoke tests passed.

### Step 9
Realistic and Cinematic take two rays per refinement frame. A depth and normal guided filter runs at indirect resolution only. The moving pass uses a lighter contribution. Compared first-person entrance in all three modes and passed Mac trace, smoke and geometry checks.

### Step 10
Checked the first-person entrance bench and door against the previous release. The bench uses a recessed timber backing and rounded edges, oriented grain and foot shading. Both tropical beds share a generated leaf texture. Mac Brave motion test on M3 Max had a median Realistic orbit interval of 16.7 ms, with zero new programs on House to Person. Trace, smoke, touch and basic checks passed. Safari has not been benchmarked for this change.

### Use compressed photographic PBR maps for Design C finishes

Step 1 of 4. Offline, touch, basic and trace checks passed. On M3 Max the baseline and new Realistic orbit both measured 16.7 ms median. Startup in these samples went from 994 to 735 ms. Basic and A/B retain the original procedural textures.

### Add Option D with open deck and porch cutbacks

D uses its own daylight bake. All indoor room polygons match C. Offline desktop and touch checks passed on macOS.

### Use shared dining chairs and potted plants in C

CC0 meshes add 266 KiB. M3 Max median orbit interval stayed at 16.7 ms in both modes. One cold start measured 1071 ms. Offline desktop, touch and basic passed.

### Improve C glazing with angle-dependent reflections

Use existing environment specular and lower paired-pane opacity head-on. No extra render pass. M3 Max median 16.7 ms, Person 46 ms, no new programs on switch. Offline desktop, touch and basic passed.

### Detail C door hardware and foyer bench joints

C now has beveled pulls, hinges, lock plates and recessed bench supports. Mac M3 Max offline Brave measured 773 ms startup, 29.9 ms Person, 16.7 ms median orbit in both modes. Desktop, emulated touch and basic passed. All four C visual steps complete. D remains at ce03847.

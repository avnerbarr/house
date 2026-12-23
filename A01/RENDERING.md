# Design C rendering checkpoints

Use main on origin. Start with git status -sb and git log -8 --oneline. Compare HEAD with git ls-remote origin refs/heads/main. If a verified checkpoint is ahead, push it before starting another. Inspect any uncommitted work and finish the first unchecked step. Never reset the working tree. Each step includes the rebuilt Olive-Court-C.html. Keep the A and B releases intact.

- [x] Baseline with the open office and recreation basement. Three r170. All three geometry checks and Node suites passed. Inspected basement orbit and plan on macOS.
- [x] 1. Pin r188, verify compatibility and retain a fallback.
- [x] 2. Refine materials and surface detail.
- [x] 3. Bake HDR indirect lighting and light probes.
- [x] 4. Add dynamic SSGI and local reflections.
- [x] 5. Tune shadows, exposure and photographic output.
- [ ] 6. Compare matched views and verify device fallbacks.

For each step run python3 check.py, python3 check.py --court, python3 check.py --compact and node --test *.test.mjs from A01. Smoke-test the offline viewer on macOS first. Check git diff --check, commit the step and this log together, push and verify. Windows and mobile remain compatibility targets until tested on hardware.

### Step 1
From A01 run npm ci --prefix render-tools and node build-court.cjs --compact. Set BROWSER to the browser executable and optionally SHOTS to a screenshot directory, then run node render-tools/smoke.cjs. Pass an HTML path to check an earlier release. Baseline 2987233 and r188 both passed in offline Chromium (Brave, macOS arm64). Use git show 2987233:Olive-Court-C.html > /tmp/house-baseline.html from the repository root to recover the previous standalone viewer. Keep generated Three shader whitespace unchanged and check source whitespace in A01. Push with git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main.

### Step 2
Mac offline checks passed on r188. C uses physical fabric and coated timber and marble. Plaster UVs follow wall dimensions. Other designs retain their previous materials.

### Step 3
Run node render-tools/bake.mjs from A01 after geometry or fixture changes. The offline bake approximates diffuse transport from visible window, skylight and evening sources with one local bounce. Projected 25 cm floor and ceiling maps plus a middle probe layer store RGB irradiance up to 4 in square-root encoding. Door openings are fixed for the bake. The time slider and evening change the blend. Direct sun stays live. Append ?basic to bypass the baked shader. Mac offline tests now include morning and evening. The Node suite checks bake freshness.

### Step 4
Mac offline test passed through Cinematic convergence. Room probes approximate fixed architecture at 48 × 24 per room. Interactive skips screen-space passes. Realistic and Cinematic sample during motion with depth-aware filtering and accumulate while idle. They do not reproject previous moving frames. Use the lighting quality button to switch.

### Step 5
Mac offline checks passed, including first-person living room, floor cutaways, evening and cinematic refinement. The procedural HDR sky is filtered once and rotated with the sun. Dusk attenuates it. Desktop uses 4096 shadow maps when supported. Cinematic averages four stationary subpixel views. Moving views use built-in multisampling.

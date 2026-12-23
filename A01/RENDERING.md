# Design C rendering checkpoints

Use main on origin. Start with git status -sb and git log -8 --oneline. Compare HEAD with git ls-remote origin refs/heads/main. If a verified checkpoint is ahead, push it before starting another. Inspect any uncommitted work and finish the first unchecked step. Never reset the working tree. Each step includes the rebuilt Olive-Court-C.html. Keep the A and B releases intact.

- [x] Baseline with the open office and recreation basement. Three r170. All three geometry checks and Node suites passed. Inspected basement orbit and plan on macOS.
- [ ] 1. Pin r188, verify compatibility and retain a fallback.
- [ ] 2. Refine materials and surface detail.
- [ ] 3. Bake HDR indirect lighting and light probes.
- [ ] 4. Add dynamic SSGI and local reflections.
- [ ] 5. Tune shadows, exposure and photographic output.
- [ ] 6. Compare matched views and verify device fallbacks.

For each step run python3 check.py, python3 check.py --court, python3 check.py --compact and node --test *.test.mjs from A01. Smoke-test the offline viewer on macOS first. Check git diff --check, commit the step and this log together, push and verify. Windows and mobile remain compatibility targets until tested on hardware.

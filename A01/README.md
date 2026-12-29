> Current source layout and commands: [repository README](../README.md). The sections below retain design history; the old transformation chain has been replaced by complete JSON layouts in `../designs/`.

# Two Blocks · A.01

Extract the ZIP, open a terminal in the folder containing index.html and run

    python3 -m http.server 8000

Open http://localhost:8000 in a WebGL 2 browser. The import map loads Three.js 0.188.0 for C and D and 0.170.0 for A and B with matching add-ons from jsDelivr. Internet access is needed for those modules. All model geometry, finishes and furniture come from local files. No package installation or build step is required.

## Suite and terrace revision

The guest bathroom opens off the end of the music hall. It has a toilet and a vanity. The entrance opens directly onto the stair. The descending flight follows the kitchen partition to the half-landing. The two ground bedrooms now share one suite with separate doors to a 10.2 m² en suite and walk-in closet. The music hall contains a model upright piano. The upstairs work studio has a computer desk and speakers. Instruments and electronics are visual furnishings.

The garden terrace replaces the loft above the seating deck. Its sliding door opens off the covered bedroom corridor. The basement has a 1.5 m deep projection beyond the façade for a glazed garden light well. The four neighboring buildings and the 6.4 m street beside the gates are illustrative exterior models. Their positions and heights are assumptions.

## Extended upper floor

This design revision opens the kitchen into the former Guest WC and retains the ground-floor en suite. The new studio and family lounge occupy the east wing. Walk through the landing and use the right half of the studio slider to reach the terrace over the entrance. Two rooms have single beds and desks. The guest bedroom retains a double bed. The solid shared wall runs along Z = 0 opposite the front path. Rooflights replace its upper windows. The full basement is one unfurnished open floor with the existing stair core. The balcony, stairwell and double-height living void remain. The timber screens, pergola, new glazing and raised roof cap are design proposals. Structural supports, foundations, loads and drainage require professional design.

## Perimeter and Person mode

The 2.4 m boundary follows the site edge. The 4.68 m telescoping vehicle gate and adjacent 1.2 m pedestrian gate share the parking side. The paved route follows the façade to the existing entrance. Click either gate or use Rooms & finishes → Open gates. Both start closed. The short paved approaches are the limit of the walkable model. The wall and gate dimensions are design assumptions.

Person keeps the house assembled and cuts away overhead geometry along the camera sightline. Whole house frames the property and marks the person's position in orange. Follow person resumes the close view. The level selector still controls which floor you walk on.

## Rendering performance

During movement the renderer uses lighter transparent glass and caps the drawing buffer at 1.5 megapixels and 1.25× display density. After 220 ms of stillness it restores physical transmission and display density up to 2×. Static sun shadows refresh after scene changes. The person uses a contact shadow. Daylight excludes the artificial lights from the shader. Stationary views skip redundant renders.

## First person

Choose First person or press F for 1.69 m eye height. Press F again to return to Person. Switching between these views keeps your location and horizontal viewing direction. If the avatar needs more clearance, Person finds a nearby clear spot.

## Explore

- Toggle Daylight and Warm Evening in the top bar. In First person, look up to see the recessed downlights. Nearby vanity mirrors render the room when viewed up close.
- Click a door slab or lever to swing it open or closed. The collision boundary follows the leaf. If the ruler is active, clicks measure instead. Plan also lets you toggle doors by clicking the leaf.

- House opens the assembled above-ground floors and garden. Separate floors displays all three levels, including the basement, with extra space between them. Measurements across separated levels include this extra space.
- Choose Ground floor, Upper floor or Basement. Full site shows the pool, sun deck, lawn and driveway.
- Plan shows exterior wall spans in metres, excluding projecting decks and rails. Room tags show X × Z and polygon area in m². “max” marks the full extents of an irregular shape. Zoom if a label is crowded out. Dimensions toggles the overlay, which hides while measuring or showing IDs.
- In House and Floor, drag to orbit, right-drag to pan and scroll to zoom. Plan uses parallel projection. Drag to pan. The corner icon resets the framing.
- Person follows an original 1.85 m adult at model scale. Click or tap clear floor to walk, use WASD or the arrow keys for direct movement, drag to turn the camera, and scroll or pinch to zoom. Select a room to move there. The ruler takes priority while active. Foreground walls and tall furnishings cut away when they block the view and return as the camera moves.
- The person routes around visible furniture, closed doors, the pool and the upper void. Open a door before selecting a destination behind it. The Pool shortcut places the person on the deck. Use the level selector for shortcuts or walk the staircase with WASD.
- First person defaults to 1.69 m eye height and 55° vertical field of view. Double-click clear floor on your level to follow a route around furniture. Open doors with one click. WASD cancels the route. Drag to look around and use WASD or hold the on-screen arrows. Keyboard up/down moves forward/back and left/right turns. Lock mouse is optional. Escape releases it. Movement checks a 17 cm half-width against solid wall runs, window sills, glass panels, hinged door leaves, the stair run and void guards. Manual first-person movement can pass through furniture. From the ground floor in Plan, the right flight leads up and the left flight leads down. Walk to the rear landing, cross to the other side and turn back. The active level changes at the turn. The Stairwell shortcut faces the flight from the hall, reversing left and right compared with the overhead plan.
- Rooms & finishes focuses the current camera on a room. In First person or House it takes you into the room at eye level. The Wardrobes field adjusts all bedroom wardrobes from 1 m to ceiling height. Checkboxes hide or show that room's furniture. The floor preset changes timber areas. Appearance choices are stored locally per design and layout when browser storage is available.
- Select the ruler and click two visible surfaces for straight-line 3D distance. A third click starts again. Click the ruler again to exit. For horizontal dimensions pick two points on the same floor. Cutaway wall caps, glazing symbols and furniture are also pickable. Measurements describe the model, including estimated geometry.
- E or the tag icon shows model IDs. White labels identify rooms, green labels identify walls and orange labels identify openings. Zoom in to separate nearby objects.

## Editing

- Each `../designs/<design>/<variant>/structure.json` owns the levels, polygons, wall centerlines, opening schedules, site bounds, upper void and material presets. Coordinates are in meters, with +X right, +Z down the sheet and +Y up. The origin is the northwest outside corner of the western building grid aligned across all levels. Each level uses local floor Y = 0.
- Wall runs follow increasing X or Z and butt together at intersections. Opening offsets run from the start to the near jamb. For hinged leaves, start or end identifies the hinge jamb. The sign gives the side of the open leaf in local Z. Positive means +Z on horizontal walls and −X on vertical walls. Sliding stackAt marks the glazed half. Doors start open.
- Each sibling `furniture.json` places each item at its bottom center. Dimensions are width, height and depth. rotationY uses radians. The hob sits on its counter. ID references use room IDs, independent of display names.
- src/builders contains the structural, furniture and shared procedural material builders. Cameras, measuring and HUD logic live in src/controls, src/tools and src/ui. src/main.js assembles the scene. src/lighting.js controls the environment, sunlight and downlights. House, Person and First person use a procedural skybox. Select Living space in First person to see the chandelier in the 5.82 m void. Select Outdoor kitchen for the grill, sink and shared table.
- Run python3 check.py after edits to verify IDs, wall footprints, opening intervals, door sweeps and furniture support and clearance. This optional check uses only the Python standard library.

## Drawing interpretation

The supplied A.01 raster has three separately drawn plans. The living depth of 4.73 m spans about 280 pixels. The 2.00 m entrance spans about 118 pixels. Both indicate roughly 59.1 pixels per meter. Local grid lines were fitted to written sizes including the 4.26 × 4.17 m kitchen, 3.17 × 3.06 m upper bedrooms, 2.00 × 3.50 m main bathroom and 6.44 × 2.54 m utility room. Other coordinates follow the raster and can differ by a few centimeters.

Typical exterior walls measure about 18 pixels (0.30 m), with interior partitions near 6 pixels (0.10 m). The central stair partition has been replaced with glass balustrades. The right-hand flight rises and the left-hand flight descends on the ground plan. Full walls use a 2.8 m ceiling. Floor shows full walls with ceilings removed. Plan cuts walls at 0.48 m with window symbols. First person restores ceilings.

Opening positions and hinge sides follow visible symbols. Sill heights, head heights, sliding versus fixed glazing where ambiguous, furniture heights, finishes and planted areas are estimates. The 3.84 × 3.24 m upper opening gives the living seating area 5.82 m of clear height (two 2.80 m stories plus a 0.22 m slab). In First person, use Living space and Upper landing to view the opening from below and above. The site is schematic, with a flat pool surface and driveway. Flat roofs, 22 cm slabs, trees, hedges and landscaping are illustrative. The 2.30 m wardrobe default is an estimate. The cars are static. Surveyed boundaries and foundations are omitted. Use the model for visualization. Verify dimensions on site before construction.

## Olive Court · B.01

Open the standalone `Olive-Court.html` in the repository root, or serve A01 and append `?option=B` to the viewer URL. The default A.01 drawing stays available without that parameter. Use Floor to orbit the cutaway, Plan to measure, or House → Rooms & finishes → Courtyard passage for a walk-through. Select Upper floor for the enlarged bedrooms, office, gallery, lounge and guest suite.

The courtyard layout is stored directly in each design’s resolved JSON data. The court opens through both roof slabs. Its tree sits in a conceptual planter above the basement. The laundry retains the original walk-in closet door from the master bedroom and has a second entrance from the parking path. The dressing room is reached through the guest bedroom. Kitchen pantry storage is a tall cabinet. Check structure, planter loading, drainage, daylight, fire safety and clearances with a local professional before construction.

To rebuild the separate viewer from A01 with Node.js, install esbuild 0.25.12 and three 0.170.0 in a separate dependency directory, then run `NODE_PATH=/path/to/dependencies/node_modules node build-court.cjs`.

From A01, run `python3 check.py --court` with Node.js 24 available to validate the transformed drawing. Run `python3 check.py` for the original layout.

## Olive Court · C.01

Open the standalone `Olive-Court-C.html` or serve A01 with `?option=C`. Select Upper floor and Plan to inspect the 2.00 m landing beside the 9.72 m² open office overlooking the living room, the study nook and the shared lounge. The garden terrace still opens directly off the landing. A 1.20 m strip along the entrance terrace remains clear for circulation. The master bedroom has separate doors to the en suite and 9.64 m² walk-in closet. A raised window replaces the former exterior laundry door. Reserve that opening for a future flat entrance.

Using B.01's full gallery as circulation, the entry, landing, passage and gallery occupied 41.5 m². C.01 counts 34.1 m² including the 4.71 × 1.20 m route through the lounge. The landing overlooks the living room through a 4.34 m glass guard. The former dressing area is open to the bedroom. These are planning estimates and exclude staircases.

The basement stairs turn 90° at the landing and descend along the perimeter wall. The 193.92 m² net basement includes 167.50 m² of open floor, a 6.82 m² laundry, 7.54 m² of stairs and a proposed 12.06 m² Mamad in the garden-side corner. These are conceptual dimensions. Verify stair headroom, structure and protected-room requirements with local professionals before construction.

The 5.82 m double-height entrance shares an opening with the stairwell. A glass guard protects the upper landing. The former 7 m² main bathroom is removed, and the shared shower room with a WC and basin remains upstairs. The former guest dressing room is now an 8.98 m² tiled en suite with a shower, WC and vanity under the existing skylight. The opening is excluded from the upper floor area. Have a structural engineer review the opening and guard before construction.

The 25.66 m² kitchen includes the former reading nook, with a pantry, drawer units below the window and a prep counter along the stairs. The 2.42 m island has 1.78 m clearance to that counter. The remaining living area is 26.31 m². The four bathrooms have veined marble walls, floors and vanity tops. Verify the revised window opening and sill before construction.

The ground-floor passage is 1.25 m wide along the inner courtyard. The slider moved 36 cm toward the entrance deck, leaving 14.63 m² of deck. The covered entrance courtyard on the existing deck has a low palm bed and a slatted bench. The planter starts 1.23 m from the hall slider. Keep it removable to allow the proposed front flat conversion.

The 7.5 m² tropical courtyard has a raised palm bed, bromeliads and a timber screen. Select Tropical courtyard in Rooms & finishes to focus on it. Confirm planting depth, drainage and slab loading before construction.

Use `python3 check.py --compact` and install with `npm ci --prefix render-tools` and build with `node build-court.cjs --compact`. This writes the C viewer separately from B.

## Editing a plan

In Plan, choose **Move** and drag a visible furniture item with a mouse or finger. Drag empty floor to pan. Select an item and use the arrow keys for 5 cm steps. Choose **Done** or press Escape to finish. The new positions appear immediately in the model and both walking modes rebuild their collision maps when opened.

**Export** downloads one JSON file containing changed positions on all floors. **Load** replaces all furniture positions from a file for the current design. **Undo** (Ctrl/Cmd+Z) reverses a move, load or reset. **Reset** restores the published layout. Export before refreshing, leaving the page or switching designs. Positions stay in this tab until then and do not change the published house. Finishes, camera and visibility settings are excluded from layout exports.

Furniture stays on its original floor. The hob travels with its cabinet. Structural elements and wall art stay fixed. The editor checks walls and floor support, but permits overlapping furniture such as rugs under tables. Check door swings, fittings and walking clearances after rearranging. Room visibility switches still refer to the original furniture groups.

Run `node layout.test.mjs` for placement and file validation across all three designs.

## Walking and viewer builds

Both walking modes use the same furniture and wall clearance. Click the floor in Person or double-click in First person. Destinations can move up to 30 cm to find clear floor beside furniture. Run `node navigation.test.mjs` to check navigation.

When changing shared controls, run `node build-court.cjs --original`, `node build-court.cjs` and `node build-court.cjs --compact` from A01 with the build dependencies above. These regenerate A, B and C respectively.

## Design C garden and roof

Use House to see the perimeter cypresses and 26 south-facing roof modules at a 12° tilt. The roof layout is conceptual. Check structural loads, wind uplift, waterproofing, shading and maintenance access before installation.

Rooms & finishes → Flowers switches bloom colours in the borders, courtyards and five hanging baskets. It defaults to summer. Changing the palette leaves the July solar study unchanged.

## Design C lighting

Click the compass to adjust daylight from 06:00 to 19:30 IDT on July 15. It defaults to 16:00. Top of plan is assumed north. The sky and directional shadows use the NOAA fractional-year approximation for Tel Aviv (32.085° N, 34.782° E). Run `node solar.test.mjs` to check the solar vectors. Brightness, clouds, artificial fill and Warm Evening remain artistic approximations. This viewer does not measure irradiance.

In a Design C 3D view, use the lighting quality button to cycle between **Interactive**, **Realistic** and **Cinematic**. On narrow screens look in **Rooms & finishes**. Interactive keeps the baked light and skips screen-space processing. Realistic and Cinematic use a reduced-resolution moving pass and refine 12 or 36 indirect light samples across 6 or 18 frames after motion stops. Cinematic also blends four subpixel views when stationary. A check mark indicates convergence. Plan skips the effect. Touch-first devices start in Interactive. Add `?basic` to the standalone URL to skip the baked shader and start in Interactive.

The offline bake includes 25 cm projected HDR maps, interpolated irradiance probes and low-resolution room reflections of fixed walls, glass openings and rooflights. The screen-space pass adds nearby contact shading and color bounce from the visible view. Mirrors retain their dedicated rendering. See `RENDERING.md` for build and test instructions.

To check a build, switch to First person on the upper landing, enable tracing and wait for **Traced ✓**. Hold W to see **Paused**, release and check that tracing finishes again. Repeat with evening lighting and Person mode, then switch tracing off, resize and turn it on again.

## Switching designs

Keep the six standalone HTML files together. Use the design dropdown beside the house name to switch in the same tab. Export any furniture edits first because switching loads a new page.

## GitHub Pages

Run `python3 A01/build_pages.py /path/to/gh-pages-worktree` from the repository root after rebuilding the standalone files. This makes C the homepage and adjusts its link in the design dropdown. A and B retain their original layouts.

## Design C performance

Press **P** or open **Rooms & finishes → Performance**. Switch between House and Person twice to compare cold and repeated transitions. **Save trace** downloads JSON locally. The most recent 40 mode selections and 240 rendered frames are held in memory until Clear or reload. The startup record stays until reload. No upload or persistent tracking. The file includes the graphics adapter name when available.

All times are milliseconds. Response is the browser navigation response end, measured from navigation start. Setup is click handling. First render includes CPU time submitting scene and shadow work and possible driver waits. New programs is the net change in Three.js program count. Next frame is the next animation callback after submission. GPU ready is the elapsed time from click until a nonblocking WebGL fence is observed complete, rounded up by polling on animation frames. It includes queueing, CPU work and polling delay. Neither figure measures actual display presentation. Frame intervals include idle gaps. The developer tools Performance timeline also receives house: measures for startup and mode submission.

Run `node render-tools/trace.cjs` from A01 with the browser setup in RENDERING.md. Set TRACE to save a copy of the test trace. Use `--basic` to compare the fallback.

## Option D

Open Olive-Court-D.html or use ?option=D on the local server. D keeps C’s indoor rooms and side balcony. The upper terraces above the deck and porch and the entrance canopy are removed. The rooms still project over part of the outdoor areas. Fixed windows replace the two sliders facing the cutbacks.

Run `python3 check.py --open` to check D. After geometry changes run `node render-tools/bake.mjs --open` and then `node build-court.cjs --open`.

## Option E

Open Olive-Court-E.html or use ?option=E. The front one-bedroom unit faces the shared pedestrian gate. Its living room and kitchen open through sliding doors onto a 9.47 m² patio with a slatted pergola. The bedroom leads to the bathroom and laundry. The unit’s 46.96 m² net indoor area is included in the ground-floor total. The main house's primary suite replaces the upper guest suite and linen room. The walk-in closet opens off the en suite.

Run `python3 check.py --unit` and `node build-court.cjs --unit`. E uses interactive rendering without a lighting bake.


## Option F

Open Olive-Court-F.html or use ?option=F. Facing the house from the street, the open kitchen and living space are on the left, and the bedroom and en suite are on the right along the shared wall. Inside the perimeter the frontage is 9.00 m and the depth is 6.50 m. The 4.00 × 3.50 m bedroom has a front window. The nominal 5 m living frontage includes the 10 cm partition. Net indoor area is 57.45 m². The pergola is beside the entrance, with a path past the parked cars to the main courtyard.

In F, the basement, ground floor and upper floor share a stairwell along the neighbor’s wall beside the courtyard. The former stair bays hold dining for eight and the upstairs office. Both the living room and entrance remain double height. The patio door enters the main foyer beside the stair landing. A 1.30 m clear passage leads into the courtyard hall, and upstairs the route follows the courtyard glazing past the reading nook.

Run `python3 check.py --wide` and `node build-court.cjs --wide`.

## Design G · Open gallery

Open Olive-Court-G.html or use ?option=G. G combines C’s stairs and terraces with F’s 9 m street unit and upstairs primary suite. The bedroom corridor is 1.20 m clear, with a wider stair landing. The 9.72 m² office is open to dining below. Both that opening and the 7.56 m² entrance void are excluded from the upper floor. The main kitchen occupies 20.05 m², with the window bay returned to the living space.

Run `python3 check.py --gallery` and `node build-court.cjs --gallery` from A01.

## Design H · 30 HaNeviim

Open Olive-Court-H.html and select Plot for the survey reconstruction, sources and perpendicular distances to the nearest wall or slab corner. The inferred division starts at 2G and runs parallel to 1G–7G. Confirm its location, attached construction and apartment rights with a surveyor and the municipality. The model checks geometric offsets only. The 3D surroundings are illustrative.

H’s 2.40 × 3.40 m stairwell connects all three levels beside the front apartment. Each flight has a nominal width of 1.20 m and eight 275 mm treads leading to a 1.20 m half landing. The 5.09 × 4.20 m entrance courtyard is open to the sky. The blue bedroom extends to the courtyard edge. The stairs share a solid wall with the apartment and have tall windows directly onto the entrance courtyard. The timber front door is left of the courtyard slider. A garden slider serves the living room and paired glazed doors serve the kitchen. The entrance landing is 1.60 m deep opposite the inner courtyard, with a four-hook oak coat rack and shoe bench beside the door. Wall arrows measure the stair depth from the first tread and the entrance courtyard to the edge of the deck.

Use the **Master suite** switch beside Plot to replace the apartment with a private ground-floor suite. The switch reloads H at the selected level and view. Export furniture changes before switching. Each layout has its own furniture file format identifier. Link directly with `?suite=1&view=plan`.

Under **Rooms & finishes**, High resolution raises the resting render budget to 8.3 megapixels. Add `&hd=1` to the suite link for this view. Download 4K PNG saves the current view with a 3840 px long edge, including visible plan measurements.

Use **Show Mamad only** on the basement plan or in Rooms & finishes. The smaller option builds a stepped perimeter around the stair, landing and proposed Mamad and omits the recreation space, laundry and rooflights. **Show full basement** restores them. Floor areas compares both footprints with the active front layout. Add `?basement=mamad&level=basement&view=plan` to link to the smaller plan. Export furniture edits before switching.

H’s full basement extends under the rear deck and both courtyards. Dashed outlines in the basement plan show the three glazed openings above. These are conceptual walk-on rooflights. Structural support, waterproofing, drainage, daylight performance and permission to build beneath outdoor areas need professional review.

In G and H choose Plan → Wall arrows to see clear spans. Use Rooms & finishes → Floor areas for the itemized net measurements. Outdoor surfaces and upper openings are listed separately.

Run `python3 check.py --stepped`, `node --test *.test.mjs` and `node build-court.cjs --stepped` from A01.

### Design I · Patio stair

Run `node build-court.cjs --patio` and `python3 check.py --patio`. Combine `--patio` with `--suite` and/or `--mamad` in the checker. The viewer uses the same layout switches as H. In First person, choose Living space under Rooms & finishes to look across the seating toward the stairs and patio.

### Designs J and K · Rear extension

Build J with `node build-court.cjs --large-court` and K with `node build-court.cjs --large-living`. Use the same flags with `python3 check.py`. Both extend the living room facade to the kitchen line and relocate the deck into the garden. The court measures 6.95 × 3.20 m in J and 4.50 × 3.00 m in K.

In J and K, **Rooms & finishes → Open patio glass** controls both levels. The leaves start stacked to the sides. The landing and stair guards stay in place.

### Designs L through Q · Patio and stair options

| Stair position | 4.50 × 3.00 m court | 6.95 × 3.20 m court |
| --- | --- | --- |
| Between courtyard and bathroom | L | M |
| Behind courtyard along shared wall | N | O |
| As in L and M with a 3.00 × 1.60 m upper hall terrace above the entrance | P | Q |

Build with `node build-court.cjs --L` and validate with `python3 check.py --L`, substituting the desired letter. Add `--mamad` and/or `--suite` to the checker to exercise either switch. In N and O the entry moves toward the driveway, and the upper corridor wraps around the courtyard.

### Design R · Recessed primary wing

R pulls Q's upper street wall back 2.62 m. The shared shower moves beside the blue bedroom. The lounge projects over the entrance and the terrace moves toward the garden. Build with `node build-court.cjs --R` and check with `python3 check.py --R`.

### Design S · Wider children's rooms

S keeps R's recessed primary wing. A 6.95 × 2.50 m courtyard lets the 1.20 m hall shift 70 cm toward the patio. Coral has a 3.20 m sleeping area and Blue measures 4.25 × 3.00 m. Build with `node build-court.cjs --S` and validate with `python3 check.py --S`.

### Plan scale, first person and appearance

In Plan the metric bar follows the current camera zoom. **50 cm grid** uses a common building origin and fades at small scales. **Lock zoom** keeps the same scale and centre across floors. Fit reframes the selected floor. Zoom remains adjustable.
In First person drag down to see the animated resident's hands, knees and shoes. While in First person, open Rooms & finishes to adjust the vertical field of view (35–90°) and eye height (1.10–2.00 m), toggle the body or select Look down at body. Look forward levels the view. Reset view restores 55° and 1.69 m. The two sliders save in browser storage. The first-person figure scales with eye height. Person mode retains its 1.85 m figure.
In Plan select **Library** or expand **Furniture library** in Rooms & finishes. Click a supported piece in Plan or Floor, or pick the room and piece. Shape alternatives preserve the footprint. Choose swatches for individual pieces and use House finishes for coordinated wall, floor, metalwork and deck palettes. Restore this piece affects one object. Reset furniture & finishes restores appearance across that layout without moving objects.
Appearance changes save in browser local storage by design, front layout and basement option. They are separate from position exports. Different devices and local files can have different storage. Use `?basic` for procedural textures. C through S otherwise include the existing local photographic maps, with no new lighting pass.
Run `BROWSER='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' node A01/render-tools/viewer-check.cjs Olive-Court-S.html` from the repository root for offline plan and appearance checks.

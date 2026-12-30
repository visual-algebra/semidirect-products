# Semidirect products

An offline Visual Algebra explorer for the inflation method. Open [the single-file edition](dist/Semidirect%20products.html) in a browser, or open [index.html](index.html) beside its scripts and stylesheet. The diagrams, names, calculations, and controls run locally.

## Navigation and catalog

**Home** and the app title return to the illustrated starting page. **Visual Algebra** opens the app collection. After you start a construction, **Resume construction** on Home returns to your current group and step in this tab. [Launch the app](https://visual-algebra.github.io/semidirect-products/).

**Catalog** uses the Small Group Explorer snapshot shared by Split Exact Sequences. Of 137 groups, 110 admit a splitting with both factors nontrivial. The default list shows these 110. Search all groups or choose **No splitting** to see examples such as Q₈ and follow their links to products where they occur as factors.

The catalog counts 73 direct products and 153 semidirect products with nontrivial action. Two splittings of G count as one if an automorphism of G carries both factors to the corresponding factors. Direct products count once up to swapping factors. For example, D₆ has one direct and three semidirect decompositions.

Choose **Inflate** on a card to load the factors and the conjugation action. Book pairs retain the full labeling map chooser. Additional pairs open with their action fixed. For normal factors beyond the book's noncyclic groups, the automorphism diagrams show the image of the action, labeled im θ. Cyclic factors show the full automorphism group.

**Subgroup lattice** uses the Split Exact color convention. Blue marks A and red marks B. The red dashed outline encloses all conjugates of B. Select a subgroup to highlight it in the product graph. **Focus on factors** hides unrelated edges. Crowded rows use dots. The lattice, map comparisons and Cayley table share a panel below the construction. Examples opens as a separate page.

**Left-to-right** follows right multiplication. **Right-to-left** follows left multiplication, with local coordinates bx and the inverse rewiring in balloon b. Ordered pairs always give the canonical coordinates of the element. Function composition applies the right-hand map first.

**Compare** groups diagrams by action, splitting or order. Choose **D₆** and check **Show subgroup lattices** to compare the four splittings with their respective factors highlighted. Auto places up to four diagrams in a row on wide screens. Use **Show 2**, **Show all**, or **Add diagram** to change the count. The arrows on each card move it earlier or later. The selectors below it choose an order and then a specific construction.

## Saving an animation

Use **Animate** and **Export** on the inflation timeline to save the construction. Other views offer **Export** after an animation has been recorded. Choose **MP4 video** for full HD playback or **Animated GIF** for a continuous loop. MP4 appears when the browser can encode H.264. The browser creates the file locally, including in the standalone edition.

## First construction

1. Choose **Try the inflation method** to see the four rewired balloons for C₅ ⋊₂ C₄. Use **Start**, then **Play**, to watch from the beginning. The timeline can be dragged. Left and right step through the animation, and Space pauses or resumes it when focus is outside a control.
2. Select a different image of b. Try σ₄ and look for repeated copies. In **Labeling map**, trace the forced labels or highlight the kernel and image.
3. At **Rewire**, choose **Hands-on**. Click a local vertex to connect all copies of it. Once all five families are connected, click each balloon to pop it. Click **Product** to skip ahead at any point.
4. In **Product**, select a vertex and switch between Popped, Rewire A and Rewire B. The last layout uses the inverse of the balloon's permutation to place each labeled vertex. Balloons adds gray coset outlines without moving vertices. Compatible examples also have Rings. Drag vertices or the background and use the view reset to restore the drawing.
5. From 1, walk b then a. Reset and walk a, a, b. For the doubling map both paths end at a²b. Try the same experiment with the trivial map. Choose **Deflate** to recover B.

## More experiments

- **Automorphisms** shows the action on A, including a relabeling view, composition, and an interactive Cayley table. The right-hand map is applied first. For Q₈, the 24 vertices are arranged in six four-cycles and the selected rewiring appears beside them.
- **Try any labeling** tests the images of the original generators against every Cayley edge. With C₅ and C₂ try σ₂. An amber warning identifies the conflicting labels. The provisional drawing remains available for tracing paths. Compare bab and a² from both 1 and b. Group operations are disabled in this experiment.
- **Compare maps** uses a common layout and timeline. On the final graph, hide the unchanged edges. Try C₈ with C₂ in the Rewire B grid.
- **Examples** includes all four D₆ decompositions in the catalog. Choose C₆ with C₂, C₃ with V₄, or either of the D₃ with C₂ examples. For DQ₈, choose D₄ or Q₈ with C₂ and the indicated inner action. Open **Subgroup lattice** and select a subgroup to see its elements, normality, and conjugacy class size, then highlight it in the graph.
- **Generators** changes how each factor is drawn. For D₃ try the two reflections f and rf. The map selector still specifies images of the original generators, so the construction stays fixed.
- Kernel, image, quotient and multiplication details appear at the corresponding stages. **Multiply**, **Relations**, and **Iterate** are available for valid products. **Construct holomorph** uses the identity homomorphism from Aut(A).
- **Copy link** saves the view in the URL fragment. A local file link works on a computer with the HTML at that path. For links across computers, serve the static files at a shared address. The download icon saves SVG. **View TeX** offers editable TikZ, a standalone .tex file and the optional visualalgebra.sty package.

## Scope

The factor menu contains the book pairs and their reversals. B can also be Aut(A) with its canonical action. All catalog decompositions have lattice views. For extra holomorphs, lattices are available through order 64. The largest optional holomorph has order 192. Zoom and edge visibility controls help with dense diagrams. Names on Reveal are specific to the supported examples. There is no general group identification service.

## Development

The source uses plain HTML, CSS and JavaScript. No install or build is needed to open index.html.

- `math.js` builds finite operation tables, enumerates homomorphisms and automorphisms, and computes subgroup covers.
- `draw.js` generates SVG geometry and interpolates the animation.
- `catalog.js` constructs the labeling map from conjugation in the source group. `lattice.js` computes conjugacy classes, roles and placement.
- `node sync-catalog.cjs` and `node sync-lattices.cjs` optionally refresh the checked-in data from the neighboring `../split-exact` and `../small-groups` projects. Neither script is required to run or bundle the app.
- `node test/export.cjs` checks the GIF and MP4 files in Chrome.
- `app.js` handles the workspace, playback, selection, view links and exports.
- `node portable.cjs` rebuilds the standalone file.
- `node --test test/*.test.cjs` checks group laws, conjugation, lattice covers, inconsistent assignments, and every edge of the book products across layouts.
- `node test/browser.cjs` runs the UI checks with Playwright and Google Chrome available. Pass the path of the standalone HTML as an argument to test the offline edition instead.

# The Impossible Case • Interaction performance

Implement and verify these fixes in the current Astro repository. Work on the branch or working tree already open in Antigravity. Preserve other edits. The reader reported lag while scrolling, answering and using False Signals. Start with the first two changes in Issue 002, where the delay was easiest to reproduce.

## What to preserve

- Keep the exact case text, translations, clinical logic, art, visual identity, charts, reveals and educational pacing. Keep the two language routes equivalent.
- Match each change against the latest source. The site changed during testing on 19 December 2026. Locate the source by the functions and selectors below, including any common generator used for English and French. Edit that source and rebuild normally. Leave generated files under `dist/` and hashed `_astro` bundles alone.
- Keep the existing offline fallbacks, vote deduplication, privacy rules, history state, previous answers, handoff between languages, spoiler protection, citation controls, deep links, keyboard focus, screen-reader announcements and reduced-motion support. Never send synthetic votes to production. Stub vote requests, analytics and subscription requests in browser tests.
- Keep the existing hosting and dependencies. No visual redesign, additional loaders, page transitions or broad CSS overrides. Commit or deploy only as already authorized for this repository.

## What the prototype measured

A local copy of the public pages ran in headless Chromium at 390 × 844 CSS pixels, 2× pixel density and 4× CPU slowdown. The comparison used the same local server and stubbed remote services. These numbers describe controlled interactions. Actual devices and refresh rates vary.

| Interaction | Baseline | Local prototype |
| --- | --- | --- |
| Issue 002, Next from steps 2 and 3 | About 520–540 ms of animated scrolling | One instant reposition, no continuing scroll in the following frames |
| Issue 002, confidence choice at step 4 | 80 ms median click event duration | 32 ms median, 12 taps per version across three runs |
| Issue 002, mobile step 2 answer and step 4 CT reveal | Two calls to scrollIntoView per action | One per action |
| False Signals, 60 slider input events on consecutive frames | 122 canvas clears | 62 in the same observation window |
| False Signals, 12 synthetic resize events without a size change | 24 canvas dimension assignments | 0 |

The click timing uses Chromium Event Timing for click events. The scroll timing is time until the last moving frame. Canvas counts measure drawing work. They do not establish a particular frame rate or a field INP score.

## 1. Issue 002 • The Bullet With No Exit

Apply to `/bullet-with-no-exit/` and `/fr/la-balle-sans-sortie/`. These are reference diffs from the local prototype, with paths and offsets from the rendered HTML. Adapt the changes to the equivalent source functions, retaining any newer code. Do not run a blind patch against generated HTML.

- Make programmatic scene changes instant. Root smooth scrolling was animating the return from the bottom of the previous scene to the top of an entirely new scene.
- On mobile, focus the answer or result with scroll suppressed. Calculate the best position, then scroll once. Show the updated plate and feedback together when they fit. Prioritize the feedback when they do not. Use the existing header height token if available and check the shorter French and English mobile viewports.
- In the prediction and confidence handlers, keep the existing choice nodes, prose and illustration. Synchronize pressed states and add or remove the confidence row. Do not restart the scene animation on these taps.
- For pick, skip, change-answer and in-scene Back, replace only the quiz or feedback and adjust the Next button. Step 2 must still update its schematic and accessible description. Keep full renders for actual stage changes, other reveals, history restoration, restart and route controls. The snippets use existing trusted HTML builders. Use the current project's equivalent rendering mechanism and never insert reader-supplied HTML.
- Do not await vote requests before showing feedback. Preserve a single delegated click handler and the existing API write rules.

```diff
--- baseline/bullet-with-no-exit/index.html
+++ prototype/bullet-with-no-exit/index.html
@@ -81,7 +81,7 @@
   font-kerning:normal;
   font-feature-settings:"kern" 1,"liga" 1;
   font-variant-numeric:tabular-nums;
-  scroll-behavior:smooth;
+  scroll-behavior:auto;
   -webkit-text-size-adjust:100%;
 }
 body{
@@ -887,6 +887,7 @@
   margin-bottom:14px;
 }
 
+#plate,#feedback,#result,#question{scroll-margin-top:80px}
 .pulse,.stage-enter{animation:open 220ms ease-out both}
 .route-draw{
   stroke-dasharray:1;
@@ -1979,6 +1980,46 @@
   });
 }
 
+function updateDraftControls() {
+  const panel = $('#predict-block');
+  if (!panel) return render();
+  panel.querySelectorAll('[data-act="predict-location"]').forEach(b => {
+    b.setAttribute('aria-pressed', String(draftPred === b.dataset.val));
+  });
+  const row = panel.querySelector('.conf-row');
+  if (!draftPred) {
+    row?.remove();
+    return;
+  }
+  if (!row) {
+    const template = document.createElement('template');
+    template.innerHTML = renderPreCtPrediction(L());
+    const controls = template.content.querySelector('.conf-row');
+    if (controls) panel.append(controls);
+  }
+  panel.querySelectorAll('[data-act="predict-conf"]').forEach(b => {
+    b.setAttribute('aria-pressed', String(draftPredConf === b.dataset.val));
+  });
+}
+
+function refreshAnswer() {
+  const a = L();
+  const scene = a.scenes[step - 1];
+  const old = $('#main #question, #main #feedback');
+  const nav = $('#main .actions .bar');
+  const plate = $('#main #plate');
+  if (!old || !nav || !scene?.q || (step === 2 && !plate)) return render();
+  old.outerHTML = quiz(scene, a);
+  const next = nav.querySelector('[data-act="next"]');
+  if (picks[step] === undefined) next?.remove();
+  else {
+    if (!next) nav.insertAdjacentHTML('beforeend', btn('next', scene.after));
+    renderConsensus();
+  }
+  // Only step two changes the illustration when an answer is shown or removed.
+  if (step === 2) plate.outerHTML = figure();
+}
+
 function render() {
   if (stopPlayCleanup) { stopPlayCleanup(); stopPlayCleanup = null; }
   cancelAnimationFrame(frame);
@@ -2143,10 +2184,18 @@
   sync();
 }
 
-function focusPoint(el, scrollTo = 'nearest') {
+function focusPoint(el, scrollTo = 'nearest', plate = null) {
   if (!el) return;
-  if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.setAttribute('tabindex', '-1');
+  if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.tabIndex = -1;
   el.focus({ preventScroll: true });
+  if (plate) {
+    const top = plate.getBoundingClientRect().top;
+    const end = el.getBoundingClientRect().bottom;
+    if (end - top <= window.innerHeight - 92) {
+      plate.scrollIntoView({ block: 'start', behavior: 'instant' });
+      return;
+    }
+  }
   el.scrollIntoView({ block: scrollTo, behavior: 'instant' });
 }
 
@@ -2273,7 +2322,7 @@
       draftPredConf = null;
     }
     try { history.replaceState(snapshot(historyDepth), '', urlFor(step, opened)); } catch {}
-    render();
+    updateDraftControls();
     const refocused = $('[data-act="predict-location"][data-val="' + val + '"]');
     if (refocused) refocused.focus({ preventScroll: true });
     return;
@@ -2283,7 +2332,7 @@
     if (!val) return;
     draftPredConf = draftPredConf === val ? null : val;
     try { history.replaceState(snapshot(historyDepth), '', urlFor(step, opened)); } catch {}
-    render();
+    updateDraftControls();
     const refocused = $('[data-act="predict-conf"][data-val="' + val + '"]');
     if (refocused) refocused.focus({ preventScroll: true });
     return;
@@ -2372,18 +2421,17 @@
     try { history.pushState(snapshot(historyDepth), '', urlFor(step, opened)); } catch {}
   }
 
-  render();
+  if (target === '#question' || target === '#feedback') refreshAnswer();
+  else render();
 
   if (target) {
     if ((step === 2 && target === '#feedback' || target === '#result') && matchMedia('(max-width:760px)').matches) {
-      focusPoint($(target));
-      const pl = $('#plate');
-      if (pl) pl.scrollIntoView({ block: 'start' });
+      focusPoint($(target), 'center', $('#plate'));
       return;
     }
     focusPoint($(target), target === '#feedback' ? 'center' : 'nearest');
   } else {
-    window.scrollTo(0, 0);
+    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
     const heading = $('#main h1');
     if (heading) heading.focus({ preventScroll: true });
   }
@@ -2409,7 +2457,7 @@
     if (ctOpenedInAttempt) ctOpenedByAttempt[attemptId] = true;
   }
   render();
-  window.scrollTo(0, 0);
+  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
   const heading = $('#main h1');
   if (heading) heading.focus({ preventScroll: true });
 });
```

## 2. Issue 001 • Wide Awake

Apply to `/wide-awake/` and `/fr/wide-awake/`. Keep the existing scroll progress cache, single-frame scheduling and offscreen animation guards. The newer deployment already has those improvements.

Open the reveal and move to its destination once. Drop the forced width read, the fixed 60 ms wait and the duplicate timed jump on the gate deep link. Keep the short reveal animation, focus behavior and screen-reader support. Ensure `scheduleBar(true)` corresponds to a measurement request in the current source. Recalculate the cached landmarks on layout changes, including font readiness, opened notes and changed feedback, without measuring every scroll event.

```diff
--- baseline/wide-awake/index.html
+++ prototype/wide-awake/index.html
@@ -274,7 +274,7 @@
   font-feature-settings:"kern" 1,"liga" 1;
   font-variant-numeric:tabular-nums;
   text-align:left;
-  scroll-behavior:smooth;
+  scroll-behavior:auto;
   -webkit-text-size-adjust:100%;
 }
 body{margin:0;font-weight:400;overflow-x:hidden}
@@ -3460,28 +3460,26 @@
   }
 }
 
+function revealSection(rev, wasOpen, scrollTarget, id, focusId) {
+  rev.setAttribute('data-unlocked', 'true');
+  if (!wasOpen) rev.classList.add('just-opened');
+  if (scrollTarget) {
+    const target = $(id);
+    const title = $(focusId);
+    if (title) {
+      if (!title.hasAttribute('tabindex')) title.tabIndex = -1;
+      title.focus({preventScroll: true});
+    }
+    target?.scrollIntoView({block:'start', behavior:'instant'});
+  }
+  scheduleBar(true);
+}
+
 function unlockStage1(scrollTarget) {
   const wasOpen = isOpen1;
   isOpen1 = true;
   renderReaction();
-  const rev = $('reveal-ecg');
-  rev.setAttribute('data-unlocked', 'true');
-  if (!wasOpen) {
-    rev.classList.remove('just-opened');
-    void rev.offsetWidth;
-    rev.classList.add('just-opened');
-  }
-  if (scrollTarget) {
-    setTimeout(() => {
-      const target = $('the-ecg');
-      if (target) {
-        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
-        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
-        target.focus({ preventScroll: true });
-      }
-    }, 60);
-  }
-  updateBar();
+  revealSection($('reveal-ecg'), wasOpen, scrollTarget, 'the-ecg', 'the-ecg');
 }
 
 function unlockStage2(scrollTarget) {
@@ -3491,25 +3489,7 @@
   if (committedCall && (!voteCache || !voteCache.q1)) {
     fetchVotes();
   }
-  const rev = $('reveal-hearts');
-  rev.setAttribute('data-unlocked', 'true');
-  if (!wasOpen) {
-    rev.classList.remove('just-opened');
-    void rev.offsetWidth;
-    rev.classList.add('just-opened');
-  }
-  if (scrollTarget) {
-    setTimeout(() => {
-      const target = $('the-reveal');
-      const title = $('rev-title');
-      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
-      if (title) {
-        if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
-        title.focus({ preventScroll: true });
-      }
-    }, 60);
-  }
-  updateBar();
+  revealSection($('reveal-hearts'), wasOpen, scrollTarget, 'the-reveal', 'rev-title');
 }
 
 function showRefs() {
@@ -3674,9 +3654,9 @@
   if (!b) return;
   const act = b.dataset.act;
   if (act === 'top') {
-    window.scrollTo({ top: 0, behavior: 'smooth' });
+    window.scrollTo({ top: 0, behavior: 'instant' });
   } else if (act === 'start') {
-    $('patient-one').scrollIntoView({ behavior: 'smooth', block: 'start' });
+    $('patient-one').scrollIntoView({ behavior: 'instant', block: 'start' });
   } else if (act === 'pick') {
     if (isOpen1) return;
     const choice = b.dataset.choice;
@@ -3853,7 +3833,7 @@
       try { history.replaceState(history.state, '', window.location.pathname + window.location.search); } catch {}
     }
     saveHistory001();
-    window.scrollTo({ top: 0, behavior: 'smooth' });
+    window.scrollTo({ top: 0, behavior: 'instant' });
     updateBar();
   }
 });
@@ -3888,6 +3868,20 @@
 
 window.addEventListener('scroll', () => scheduleBar(false), { passive: true });
 window.addEventListener('resize', () => scheduleBar(true), { passive: true });
+// A new lead, note or late response may change height without a viewport resize.
+const refreshLandmarks = () => scheduleBar(true);
+document.fonts?.ready.then(refreshLandmarks);
+window.addEventListener('pageshow', refreshLandmarks);
+if (typeof ResizeObserver !== 'undefined') {
+  const barObserver = new ResizeObserver(refreshLandmarks);
+  document.querySelectorAll('body, main, main section, .gate, footer')
+    .forEach(el => barObserver.observe(el));
+}
+for (const id of ['reveal-ecg', 'reveal-hearts']) {
+  $(id).addEventListener('animationend', event => {
+    if (event.target === $(id)) refreshLandmarks();
+  });
+}
 
 function scheduleVotesAfterPaint() {
   requestAnimationFrame(() => {
@@ -3958,10 +3952,7 @@
     saveHistory001();
     requestAnimationFrame(() => {
       scrollToGateContext();
-      setTimeout(() => {
-        scrollToGateContext();
-        updateBar();
-      }, 40);
+      updateBar();
     });
   } else {
     saveHistory001();
```

## 3. False Signals • The 85% Ceiling

Apply in the shared instrument for `/false-signals/the-85-percent-ceiling/` and `/fr/faux-signaux/le-plafond-85/`. The running animation already draws every frame. The input handler also calls the drawing function and the resize handler reassigns the canvas width and height even when they did not change.

Use one animation scheduler per connected instrument. Preserve the existing model, sample table, pulse amplitudes, colours, stroke styles, beat rate, accessibility text, lab, presets and locale-specific formatting. Keep the homepage preview separate. The following is the scheduling logic of the tested prototype expressed with descriptive identifiers for the source component. Map the names to the current code. Replace the old loop and input-to-draw path so there is only one scheduler.

```js
// Inside connectedCallback. Reuse the component's abort signal and lifecycle.
let frameId = 0, previous = 0, sizeDirty = true, fieldsDirty = false
let repaint = true, intersecting = false, pixelRatio = 0
// Reuse the existing canvas, ctx, width, height, phase and paused variables.
function queueFrame() {
  if (!frameId && document.visibilityState === 'visible') {
    frameId = requestAnimationFrame(frame)
  }
}
function resizeIfNeeded() {
  const box = canvas.getBoundingClientRect()
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  if (width === box.width && height === box.height && pixelRatio === ratio) return false
  width = box.width
  height = box.height
  pixelRatio = ratio
  const nextWidth = Math.round(width * ratio)
  const nextHeight = Math.round(height * ratio)
  if (canvas.width !== nextWidth) canvas.width = nextWidth
  if (canvas.height !== nextHeight) canvas.height = nextHeight
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return true
}
function frame(now) {
  frameId = 0
  if (document.visibilityState !== 'visible') return
  const resized = sizeDirty && resizeIfNeeded()
  sizeDirty = false
  const changed = fieldsDirty
  fieldsDirty = false
  if (changed) updateFields() // Read latest values, refresh text, ARIA and amplitudes. No draw.
  const running = !paused && intersecting
  if (running && previous) {
    phase = (phase + Math.min(100, now - previous) * 74 / 60000) % 1
  }
  previous = running ? now : 0
  if (running || changed || resized || repaint) drawWaveform()
  repaint = false
  if (running) queueFrame()
}
function onInput() {
  fieldsDirty = true
  queueFrame()
}
function onResize() {
  sizeDirty = true
  queueFrame()
}
function syncMotion() {
  cancelAnimationFrame(frameId)
  frameId = 0
  previous = 0
  // Retain the current localized button label and paused-state styling here.
  repaint = true
  queueFrame()
}
```

- For each range control, replace its current input listener with `onInput`. Keep the status announcement debounce separate. Update the visible reading and labels by the next frame. Ensure the language link reflects final slider values even when the switch follows a drag immediately.
- Split the old update function into updating the fields and drawing. Initial render, presets, the lab toggle and the experiment can update fields immediately. Clear `fieldsDirty`, set `repaint` and queue a frame afterward. A paused instrument still needs one redraw for a value change.
- Call `onResize` from the existing resize observer and device-pixel-ratio or viewport resize handling. Keep the existing intersection observer, set `intersecting` from it and call `syncMotion`. Also call it on motion preference, play/pause and visibility changes. Reuse the existing cleanup that aborts listeners, disconnects observers and cancels the pending frame and announcement timer. Keep the fallback readable when JavaScript is disabled.

## 4. Verify before reporting success

1. Build and serve the production bundle locally. Test both languages at 390 × 844 and 1440 × 900, plus a short mobile viewport. Use touch and keyboard. Test reduced motion and check for new console errors or failed resources.
2. In Issue 002, advance from steps 2 and 3 after scrolling down. Log scroll position for 800 ms after each tap. Expect one reposition with no trailing spring or second jump. For a prediction and confidence change verify the original prose and figure nodes remain connected. Check change-answer, skip, history Back and Forward, committed CT prediction, reflection, both route views, replay and restart. Confirm the step 2 schematic changes when the answer changes.
3. In Wide Awake, test both choices, confidence, both reveals, skip, restart, note toggles, the chest explorer, keyboard focus after each transition and the `#patient-one`, `#gate` and `#chest-explorer` links. Ensure the sticky header does not hide the focused section.
4. In False Signals, send 60 input events over 60 frames. Count clearRect on `#strip` and watch for duplicate drawing on one frame. Check that identical resize events do not reallocate the canvas. Pause, drag, resume, background the tab, resize, try all three presets and switch languages. Confirm the experiment still shows 85% when the fractional value changes from 85% to 42.5%, with French decimal formatting preserved.
5. Return the source files changed, before/after measurements under identical conditions and any remaining regressions. Do not promise field performance from a local run. If any item is already fixed in the current branch, verify it and avoid adding a second implementation.

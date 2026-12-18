# The Impossible Case • Let the reader make a call

Implement this in the existing Astro repository for [The Impossible Case](https://www.readimpossiblecase.com/). Edit the actual source and run the checks. Deliver a working local preview and a focused diff. Leave production deployment for my review.

## The editorial brief

Give the reader a moment to decide while the outcome is still uncertain. Let events unfold. Only then, bring back one detail they might read differently. The story gets the last word.

A reader who never answers must be able to finish both stories with the same number of required taps as today. A reader who answers can record confidence with **one optional tap**. Never require confidence, a second hypothesis, a written justification or a second confirmation. Keep the original headlines, narrative paragraphs, dramatic pauses, illustrations, scene order, closing lines and clinical references.

| Issue | English route | French route | One place to enhance |
| --- | --- | --- | --- |
| 001 | `/wide-awake/` | `/fr/wide-awake/` | Second patient, first decision, before the hospital ECG |
| 002 | `/bullet-with-no-exit/` | `/fr/la-balle-sans-sortie/` | Three-month readmission, immediately before the repeat chest CT |

The English and French versions must ship together. Use the existing localized titles, including *Les yeux ouverts* for Issue 001 if still current. These identifiers reflect the published pages. Inspect the current repository first. If identifiers changed, find the equivalent moments by meaning. Preserve any newer design, accessibility, SEO or attribution changes.

## Work from the current experience

1. Locate the authoring files, translation dictionaries, generators, vote handlers, history and language-switch code for all four routes. Edit the source of truth. Update generated copies through the established build. Leave unrelated work intact.
2. Capture the original interactive flow on desktop and mobile. Note the number of actions from each decision to the next scene, including the skip path. Preserve the scroll-based structure of 001 and the step-based structure of 002.
3. Use a small shared state helper if practical. Keep the two existing rendering systems. Avoid a new framework, route, package, API or design system. Reuse the project’s current type, spacing, muted rules, focus styles and amber accent.
4. Preserve the existing homepages, canonical URLs, alternate-language links, metadata, author links, structured data, source drawers, citation tools, progress, share actions, print and no-JavaScript reading paths. No sitewide redesign.

## Interaction shared by both issues

**Before selecting** — Show the story, its choices and a way to continue. Keep the confidence controls completely absent from layout and keyboard order. No introductory instructions, badges, empty panels, default selections, timers or previews of other readers’ answers.

**After selecting** — Keep the choice editable. Use a fine amber indicator and a clear selected state. Reveal a single quiet row directly below the answers. Keep the main action in place where possible. Reuse the existing footer area. At narrow widths let the label wrap rather than shrinking text or touch targets.

| Meaning | English | Français |
| --- | --- | --- |
| Group label | Confidence (optional) | Degré de certitude (facultatif) |
| Low | Low | Faible |
| Moderate | Moderate | Moyen |
| High | High | Élevé |
| Reflection label | Your call | Votre choix |
| Confidence text | Low confidence / Moderate confidence / High confidence | Certitude faible / Certitude moyenne / Certitude élevée |
| Share link | Share this question | Partager la question |
| Successful copy | Link copied | Lien copié |

Use accessible, mutually exclusive toggle buttons with `aria-pressed` in a labelled group, or an equivalent accessible pattern. Selecting a different answer clears the old confidence. Pressing the same answer again clears both. Confidence can be changed or cleared independently. A choice never submits a vote, reveals evidence, scrolls the page or moves focus on its own. Keep skipped confidence as `null`. Never interpret it as low.

**When continuing** — The existing action that opens the next evidence locks the current choice, if present. This is the only commit action. Use story verbs, never “Submit”, “Check answer”, “Lock in” or “Calibration receipt”. Skip gives exactly the same story and evidence. It creates no response or personalized feedback.

**After the reveal** — Evidence comes first. Only for a reader who made a choice in this run, show a small line in the flow of the article, then one short answer-specific observation in the body font. Use a single subtle top rule and no card background. Allow a natural wrap in French. Omit the confidence segment and its separator when unanswered.

Example in English

> Your call · 12-lead ECG · Moderate confidence  
> He had already collapsed at home. The hospital ECG gave you a way to compare what different leads recorded at the same moment.

Example in French

> Votre choix · ECG à 12 dérivations · Certitude moyenne  
> Il avait déjà perdu connaissance chez lui. L’ECG réalisé à l’hôpital permettait de comparer plusieurs dérivations au même instant.

Keep each note inside the existing scene. Never repeat a reveal headline, score confidence, diagnose bias, applaud a correct selection or show a failure state. No red or green feedback, correctness icons or new modal.

## Issue 001 • The second patient

### Adapt the existing first decision

Use the existing `#gate` in the second patient’s section. Keep the question about what the reader would do. This is an action choice. Do not turn it into a demand to guess a rare diagnosis. Preserve both options and their existing meanings.

| Existing choice | Existing vote | English summary | French summary |
| --- | --- | --- | --- |
| `artifact` | `q1 / A` | Artifact again | Encore un artéfact |
| `other` | `q1 / B` | 12-lead ECG | ECG à 12 dérivations |

- Keep the current question and option labels, allowing minor French typographic corrections. Do not add the confidence row to the first patient, the waveform question or the chest explorer.
- With no choice, keep the existing skip action. With a choice, show the optional confidence row and the existing continuation action. Use “See the 12-lead ECG ↓” and “Voir l’ECG à 12 dérivations ↓”. It must take one action to proceed after selecting, just as it does today.
- Today `pick` can set `picked`, call `renderReaction()` and submit `q1` immediately. Separate a draft selection from the committed answer. The proceed handler commits it and opens `unlockStage1`. Keep the skip path opening the same ECG. No vote on draft or skip. Never leave buttons disabled because of a network failure.
- Remove the first gate’s immediate verdict, “Locked” badge, premature breakdown and any redundant “question skipped” announcement. Keep the selected answer discoverable when scrolling back. Never tell the reader they anchored.
- Let the ECG, observation question and full reveal play in their original order. **Wait until `unlockStage2` to show the first decision’s reflection.** Place it after the explanation and the existing `.clue-strip` inside `#the-reveal`, before `#chest-explorer`. Never separate `#rev-eye`, `#rev-title` or `#rev-body`. Keep the reveal title as the focus target. Opening the second gate by skipping its observation still shows the first reflection if the first choice was committed.

Use this exact reflection copy, subject to source verification.

| Choice | English | Français |
| --- | --- | --- |
| `artifact` | The first patient was shivering. This man had lost consciousness before anyone attached an electrode. What could explain that earlier collapse? | Le premier patient frissonnait. Cet homme avait perdu connaissance avant même la pose des électrodes. Comment expliquer ce malaise initial ? |
| `other` | He had already collapsed at home. The hospital ECG gave you a way to compare what different leads recorded at the same moment. | Il avait déjà perdu connaissance chez lui. L’ECG réalisé à l’hôpital permettait de comparer plusieurs dérivations au même instant. |

### Protect the reveal at the second decision

Keep `#gate-2` as a brief visual observation. Retain its original answers, vote mapping, skip and continue actions. It receives no confidence control or second reflection. The current `react2Stops`, `react2Fades` and `react2Equal` lines name the anatomical surprise before its headline. Replace all three in **both locales**, including any static fallback or generated source. Remove grading and the locked badge from this feedback.

| Key | English | Français |
| --- | --- | --- |
| `stops` | Look at the same instant in both leads. In V5, the rapid deflections are still there beneath the regular pattern. | Comparez les deux dérivations au même instant. En V5, les déflexions rapides restent visibles sous le tracé régulier. |
| `fades` | The rapid signal is strongest in V1. In V5 it fades, and a regular rhythm stands out. | Le signal rapide domine en V1. En V5, il s’atténue et un rythme régulier se distingue. |
| `equal` | Compare the height of the rapid deflections. They are much smaller in V5. | Comparez l’amplitude des déflexions rapides. Elle est nettement plus faible en V5. |

Keep the transition into the existing reveal clean. Before that point, no new visible text, announcements, tooltips, choice labels, share text or accessible descriptions should disclose the anatomy, transplant history or final explanation. Preserve accurate descriptions of the observable ECG and the existing explicit spoiler warnings for optional source access. Keep the distinction between the earlier single-lead recording and the later hospital ECG. Do not imply the first recording alone established the final diagnosis.

## Issue 002 • Three months later

### Let the scan answer the question

Use the existing readmission scene, currently `step === 4 && !opened`. Its heading already asks where the bullet is. Keep that heading as the only visible question. Preserve every sentence of the readmission and the existing pre-scan illustration showing the **last known** position.

Immediately above the existing action bar, add a quiet pair of optional text choices in a group labelled by the scene heading. Equal visual weight, no A/B lettering, no second heading, no new progress step.

| Local key | English | Français |
| --- | --- | --- |
| `pelvis` | Still in the pelvis | Toujours dans le bassin |
| `moved` | It’s moved again | Elle a encore changé de place |

Keep **“Open the new chest CT”** and **“Ouvrir le nouveau scanner”** visible and enabled from the first frame. The current button does both jobs. With an answer, it commits the prediction and opens the CT. Without one, it opens the CT immediately. No extra skip link or second click.

- Until the CT opens, do not introduce the destination, side, vessel, proposed route or mechanism anywhere in the new interaction. Keep the current clinical note and post-scan anatomy question hidden. Check the SVG labels, captions and accessibility tree as well as the visible text.
- Keep the two result lines together, the updated scan illustration and their original visual hierarchy. Let the result land first. Place the small personalized reflection after the complete result and before the existing anatomy question. Never insert it between the two result lines. Preserve the mobile scan focus and scrolling behavior.
- Use the selected label above as the summary. Follow it with the corresponding sentence below. Leave the post-scan question unanswered. The reflection must never hint which ventricle to choose.
- Keep this prediction separate from `picks[4]`, `quiz()`, `qIdForStep(4)`, the `pick*` click handler and the existing `q4` vote. Use a distinct action name such as `predict-location`. Do not reuse a generic handler that turns every non-A option into B. The prediction is local only. No new server poll.
- Keep the earlier flow-direction question and week-three decision unchanged. Preserve the unscored discussion, patient autonomy, clinical notes, operating-room ending, imaging comparison and replay. The later outcome must never be framed as proof that one earlier management choice was correct.

| Choice | English | Français |
| --- | --- | --- |
| `pelvis` | At three weeks, the scan put the bullet in the pelvis. What evidence did we have that it had stayed there? | À trois semaines, l’image situait la balle dans le bassin. Qu’est-ce qui indiquait qu’elle y était restée ? |
| `moved` | The earlier images showed that the bullet could move. His symptoms alone couldn’t tell us where it had gone. | On savait déjà que la balle pouvait se déplacer. Les symptômes seuls ne permettaient pas de la localiser. |

## Reader responses and privacy

Keep the existing anonymous `/api/votes` contract, issue slugs and stable option IDs. Verify the current payloads in the repository. Preserve `wide-awake` questions `q1` and `q2`, and `bullet-with-no-exit` questions `q2`, `q3` and `q4`. Do not change the meaning of collected votes.

- For 001 `q1`, submit only on a real committed answer. Never wait on a request to show the ECG. Preserve the existing duplicate-vote keys and add a per-question in-flight guard if needed. No submission on hover, draft, skip, locale change, reload, history traversal, restart or replay. Never resend a restored vote.
- Only after the full 001 reveal, and only for a committed first answer, may its reflection contain **one muted line** of valid aggregate data. Move the existing `q1` breakdown there. Suppress its old rendering path, including delayed callbacks. No duplicate chart, animation or empty space. Preserve other polls in their own contexts.
- Use the current minimum of five responses. Check nonnegative integer counts and a matching denominator for the same question. For larger samples too, describe only the observed selection. No claims about correctness, overconfidence, anchoring, expertise or what clinicians would do. Use actual values only. Example templates follow.
  - EN — “{count} of {total} responses matched your choice.”
  - FR — “{count} réponses sur {total} correspondent à votre choix.”
- Omit the line for missing, invalid, stale, small or failed results. Never attach the existing 002 anatomy poll to the new prediction. No placeholders, fake numbers or fallback statistics.
- Keep confidence and the new 002 prediction entirely on the device. Never put them in URLs, share payloads, vote requests, analytics events, logs or tracking attributes. No new analytics, account, free text or server storage.

## State and navigation

- Use stable IDs across locales. Keep drafts in memory. Store only the latest committed choice and optional confidence per issue using versioned, language-neutral keys such as `tic:call:v1:001:q1` and `tic:call:v1:002:pre-ct`. Associate the record with the current reading attempt. Use the existing session/history flow to restore the correct attempt on refresh and language change. Validate all IDs and values. Ignore incompatible or malformed data. Catch storage failures and keep the full story working in memory.
- Preserve an in-progress draft, commitment, open stage, existing answers and relevant scroll position when switching languages. Translate from IDs. Never store translated strings as state. Keep explicit navigation authoritative over a stale session. A saved answer must never unlock a reveal, preselect answers for a fresh reader or appear on an unrelated visit.
- Once the evidence has been opened, Back, Forward or “Change answer” on a different question must not overwrite that attempt’s original prediction. Preserve existing question review. Restart clears the current issue’s new attempt and draft only. Preserve existing vote guards, the other issue’s data and unrelated read progress.
- Keep existing links functional, including `#patient-one`, `#chest-explorer`, `#step-4` and `#step-4b`. Add one understated text link, “Share this question” / “Partager la question”, near the existing end-of-story sharing controls on each issue. Keep the normal full-story share intact. No floating toolbar or additional button beside the decision.
- The new share targets are `/wide-awake/#gate`, `/fr/wide-awake/#gate`, `/bullet-with-no-exit/#step-4` and `/fr/la-balle-sans-sortie/#step-4`. Use the correct origin and locale. Build the link from the target question, never from the reader’s current post-reveal hash. This shares the dilemma with its preceding context and hides the later outcome.
- A new recipient lands on the second patient’s context with the first decision in reach, or the readmission scene with the CT closed. No selected response, automatic vote, outcome, opened sources or personal state. Resolve the 001 anchor deliberately so the patient’s preceding collapse is available. Preserve all earlier content. Use native sharing when available, existing copy fallback otherwise, and a polite copy confirmation. Respect cancellation. Keep links free of answer hints.

## Visual and accessibility limits

Use the existing page typography and colors. Amber indicates selection and action. This is a reading experience. No new outer panel, dashboard, differential form, confidence slider, extra must-rule-out question, full-screen overlay, audio, gamification, score, progress counter, onboarding, persistent badge or personal statistics page.

Keep controls keyboard-operable with visible focus and comfortable touch targets. Do not use color alone. Preserve focus when a selection changes, including on the 002 renderer that replaces HTML. Use one announcement per meaningful transition. Reuse the result’s live region or existing focus target. Do not let a delayed vote interrupt the reveal. Respect reduced motion and mobile text enlargement. No hidden spoilers in screen-reader output. Without JavaScript, keep the complete linear stories and omit inert controls. Print the story without private responses or unused controls.

## Acceptance tests before handoff

Test all four routes against the production build at 1440, 1024, 390 and 320 CSS pixels. Use the established package manager, build, type checks and test suite. Add focused regression tests or provide a reproducible browser test script. Mock vote traffic during testing. Never seed the real polls.

1. **Read uninterrupted.** Skip every question in both languages. Compare tap counts to baseline. No added screen, mandatory step, empty reflection or new vote. The complete ending is reachable.
2. **Choose and revise.** Exercise both answers, all confidence levels, omitted confidence, clearing and changing selections. Confirm one deliberate commit, the correct localized reflection and no extra verdict.
3. **001 timing.** Test both first choices against all three waveform responses and skip. Verify no anatomical spoiler before the original headline. Verify `q1` is submitted at most once on proceed and remains invisible until the full reveal. Test q1 skip followed by q2 answer and the reverse.
4. **002 timing.** Open the CT directly, then test each prediction in a fresh run. The two result lines remain together. No prediction vote. Verify the actual `q4` vote, change-answer, back, clinical note and replay still work independently. Check the week-three discussion stays unscored.
5. **Resilience.** Test language switching before and after commitment, reload, direct links in a clean context, Back/Forward, restart, double taps, blocked storage, a slow or failed API and mocked totals of 4 and 5. Confirm no private data leaves the page and no stale response appears on the wrong scene.
6. **Reading quality.** Test keyboard navigation, screen-reader labels and focus, reduced motion, 200% text zoom, no JavaScript and print. Check no clipping, horizontal overflow, duplicate controls, broken links, regressions in other interactions or console errors.

Return the changed files, a short explanation of each decision point, real test results and a local preview. Include before/after views on desktop and mobile covering the untouched reading path, the selected state and the post-reveal note. Flag any unverified checks. Do not publish or modify production data.

## Editorial references

Use the existing source ledgers and the primary articles to verify all clinical wording. Keep measured findings separate from the authors’ reconstruction. Do not add invented observations, treatments, patient dialogue, numerical claims or medical advice. If wording conflicts with a source, make the smallest justified correction in both languages and identify it in the handoff.

- [Issue 001, first patient • Abdelghani et al., Heart Views](https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/)
- [Issue 001, second patient • Zernikow et al., JACC Case Reports](https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/)
- [Issue 002 • Bakir et al., The Cardiothoracic Surgeon](https://doi.org/10.1186/s43057-020-0017-5)

**Final test** — If someone only wants to read, the experience should still feel like the original story. If they choose to answer, one well-placed sentence should make them look back at a clue.


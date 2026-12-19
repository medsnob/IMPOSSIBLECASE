# Antigravity — Correct the medical content of The Impossible Case, issues 001 and 002

Work in the existing project. Implement the corrections below in French and English, build the site, exercise the interactions and report the actual results. This is one implementation task. The audit was performed on the public reader experience on 19 December 2026. Check the current checkout first. Keep equivalent fixes already present. Preserve unrelated work. Leave a reviewable local diff and preview. Do not publish, push or claim clinician approval.

## Scope and evidence rules

Inspect the source of truth for each of these pages and anything that reproduces their clinical claims.

- [001 EN](https://www.readimpossiblecase.com/wide-awake/) and [001 FR](https://www.readimpossiblecase.com/fr/wide-awake/)
- [002 EN](https://www.readimpossiblecase.com/bullet-with-no-exit/) and [002 FR](https://www.readimpossiblecase.com/fr/la-balle-sans-sortie/)
- The [English ledger](https://www.readimpossiblecase.com/errata/#provenance), [French ledger](https://www.readimpossiblecase.com/fr/errata/), both homepages, issue cards, social previews, share copy, feeds, metadata and any existing print or fallback editions.

Use the primary sources at the end to verify the corrections. Keep the distinction between observed findings, authors’ interpretations, general teaching and original schematic reconstructions. When abstract and body differ, express the uncertainty in the detailed case description. Avoid new numerical claims or imagined patient details. Give a source and pinpoint for any further factual change. Flag unresolved clinical questions in your handoff. Keep other verified content.

Preserve the voice, typography, scene order, suspense, animations, bilingual navigation, URLs, deep links, keyboard access and optional local ledger. Keep each replacement short. Use existing notes and captions. No new pop-ups, panels, tracking or design overhaul. Fix translations and shared data at source, including conditional strings in scripts and SVGs. Do not edit generated bundles alone.

## 001 — Wide Awake / Les yeux ouverts

### 1. Correct the hospital timeline throughout. Highest priority. [W2]

Section 04 currently says “Twenty days after discharge” and “Vingt jours après sa sortie”. Both contradict the paper’s Hospital Course and WA-03. The authors place the later event during that admission. Use their relative interval without inventing an exact reference date, a new admission or a discharge in between.

Use this compact replacement in the follow-up section, adapting line breaks to the existing layout.

**EN** “Twenty days later, still in hospital, sustained VT in the donor heart progressed to ventricular fibrillation. He initially remained conscious because his native heart maintained circulation. External defibrillation failed. The team urgently implanted a defibrillator. With amiodarone, both hearts maintained sinus rhythm. He was stable at discharge.”

**FR** « Vingt jours plus tard, toujours hospitalisé, il présente une TV soutenue du greffon qui dégénère en fibrillation ventriculaire. Il reste d’abord conscient grâce à la circulation assurée par son cœur natif. Après l’échec de la défibrillation externe, l’équipe implante un défibrillateur en urgence. Sous amiodarone, les deux cœurs restent en rythme sinusal. Son état est stable à la sortie. »

Use “20 days later” / « 20 jours plus tard » on the compact timeline, where space permits. Keep this order in every summary, answer, receipt, tag and accessible description.

1. At home, the man regained consciousness after syncope lasting several minutes. Weakness and confusion persisted for about two hours before he called for help. The single-lead tracing suggested VF. The authors suspected the same VT seen later. The single tracing cannot establish this.
2. At admission, the donor heart had polymorphic VT at 220/min, most evident in V1–V2. The native heart remained in sinus rhythm. Lower-amplitude VT signals were visible in other leads. An electrical shock restored sinus rhythm. Avoid suggesting that the arrival tracing showed confirmed VF.
3. Later in hospital, donor VT progressed to documented VF. External defibrillation failed on this occasion. Urgent ICD implantation, amiodarone and discharge followed. Avoid implying that the ICD implant itself immediately converted VF, that the earlier shock failed or that the patient stayed awake continuously.

### 2. Remove the unsupported frequency claim and the invented automatic alarm rule. [W1, W2, W3]

After the first decision, just beneath the home / V1 / V5 schematic, replace the entire “Why the monitor was fooled” explanation in both languages. Delete the 5–15 Hz claim and variants from active educational material. The reports describe how the tracings were interpreted. Neither establishes an automatic VF detection algorithm, a filter setting used for these patients or a measured frequency band. Retain the reveal order.

**EN** “Why one trace can mislead — Shivering produced a VF-like pattern in the first patient. In the second, a single lead suggested VF. What changes between the two hospital leads shown here?”

**FR** « Pourquoi un tracé peut tromper — Chez le premier patient, les frissons ont produit un tracé évoquant une FV. Chez le second, une seule dérivation a fait suspecter une FV. Que remarquez-vous en comparant les deux dérivations enregistrées à l’hôpital ? »

If the waveform question immediately follows, omit the duplicate question here. Replace “ALARM CH”, “alarm trace”, “VOIE ALARME” and comparable labels with “Home ECG · single lead” / « ECG à domicile · une dérivation ». Use “suggests” / « évoque » wherever the text attributes a definite diagnosis to the device.

Update the first expandable note, evidence drawer [5], WA-05 and reference synopsis. Retain the supported distinction between diagnostic bandwidth and monitoring. Avoid claiming that 40 Hz reliably removes shivering, inevitably deforms every QRS or explains either device’s behavior.

**EN** “Shivering can introduce muscle activity into the ECG. For accurate routine measurements in adults, the diagnostic ECG standard specifies an upper frequency limit of at least 150 Hz. A 40 Hz cutoff can lessen noise but makes amplitude measurements unreliable for diagnostic classification.”

**FR** « Les frissons peuvent parasiter l’ECG. Pour des mesures fiables chez l’adulte, la norme de l’ECG diagnostique préconise une fréquence de coupure haute d’au moins 150 Hz. Une coupure à 40 Hz peut réduire le bruit, mais rend les mesures d’amplitude impropres à la classification diagnostique. »

Attribute the shivering case to [W1] and the technical standard to [W3]. In WA-01 use lead adjustment and warming with blankets. The paper cannot distinguish the contribution of each. Avoid claiming active heating equipment or a specific lead placement error.

### 3. Make the clinical decision safe at the moment it appears. [W1, W2, W4, W5]

The gate presently offers “treat as artifact” or “verify with a 12-lead”. Retain the anchoring exercise. Put the assessment in the stem, before a reader chooses. Distinguish a prompt assessment from the actions indicated once an emergency is recognized.

**EN** “He’s alert and oriented. You assess his circulation and check the electrodes. If his condition allows, how would you investigate the apparent VF?” Preferred option “Obtain a 12-lead ECG promptly.”

**FR** « Il est conscient et orienté. Vous évaluez son état circulatoire et vérifiez les électrodes. Si son état le permet, comment explorer ce tracé évoquant une FV ? » Option « Réaliser rapidement un ECG à 12 dérivations. »

Keep this a learner scenario. Do not invent a documented pulse value, stable vital signs or an electrode check by this treating team. Give both answers and the skip path the same safety boundary. Keep it short and visible around the first decision.

**EN** “Never delay resuscitation or an indicated shock to obtain a 12-lead ECG.”

**FR** « Ne retardez jamais la réanimation ni un choc indiqué pour obtenir un ECG à 12 dérivations. »

In feedback, explain that ECG artifact cannot account for the earlier syncope, while the history alone cannot prove its cause. A 12-lead can help distinguish spatial patterns. Avoid promises of certain separation. In the final note scope the 10-second pulse check to health professionals assessing an unresponsive adult with absent or abnormal breathing. Keep the prompt CPR and VF defibrillation message. Remove the unsupported list mixing return of consciousness after defibrillation, awareness during CPR and continued consciousness during a rhythm. Replace with the specific contrast between patients.

**EN** “In VF, the affected ventricle cannot pump effectively. Here, the native heart initially maintained circulation even when the graft fibrillated.”

**FR** « En FV, le ventricule atteint ne pompe plus efficacement. Ici, le cœur natif a d’abord maintenu la circulation, même lorsque le greffon était en FV. »

Keep the historical shock description distinct from present guidance. The paper calls the initial treatment electrical cardioversion and does not establish synchronization. Do not prescribe synchronized cardioversion for sustained polymorphic VT. [W5] recommends an immediate unsynchronized shock in adults. Keep that explanation in the existing evidence note. No new treatment algorithm or energy setting.

### 4. Make the diagram, narrative and feedback teach the same physiology. [W2, W6]

- Replace “each surface electrode recorded both hearts in proportion to proximity” and « selon la distance ». A lead measures a potential difference. Its orientation and the electrical contributions of both hearts matter. Use “The surface ECG combined electrical activity from both hearts. Which pattern stood out depended on the lead.” / « L’ECG de surface combinait l’activité électrique des deux cœurs. Le signal dominant variait selon la dérivation. »
- In the second clinical note, waveform feedback and explorer, use “donor VT most evident in V1–V2” / « TV du greffon surtout visible en V1–V2 » and “native sinus rhythm with a weaker VT signal in V3–V6” / « rythme sinusal natif avec un signal de TV plus discret en V3–V6 ». Avoid “echo”, “cross-talk”, « foyer droit vs gauche » or any suggestion that each group records only one heart. The paper notes that the limb and V3–V6 patterns were initially interpreted as atrial flutter. This optional detail belongs only after the reveal.
- The single-lead mode currently asserts that the graft masked sinus rhythm and that there was a single summed VF-like trace. Label its explanation as a possible mechanism. The different recording conditions and scaling may also have contributed. Keep home and hospital recordings separate. Give the V1 and V5 schematic the same illustrative time base. Retain the conceptual label. No implication that the exact amplitude or rate can be measured from the artwork. Do not copy original journal tracings.
- On the anterior chest illustration, the V6 marker appears higher than V4 and V5. Align V4–V6 horizontally, with V3 midway between V2 and V4. Keep V1 and V2 at the fourth intercostal space on the right and left sternal borders respectively. V4 is at the fifth left intercostal space on the midclavicular line. V5 and V6 are at the anterior and midaxillary lines respectively, level with V4. Preserve the right-sided graft, patient orientation and schematic styling. Correct the electrode markers and highlight paths together. Do not label V2 as a right-sided electrode because it detects the right-sided graft.
- Test the observed mismatch when “Donor heart” and “V3–V6” are selected together. The readout describes the right chest while the focus is on the left. Honor both selectors consistently or disable incompatible combinations. Separate the selected lead pattern from the selected heart’s contribution. A cerebral-perfusion field must describe the patient’s circulation, not a selected organ’s output. Suitable label “Circulation in this case” / « Circulation dans ce cas ». The report attributes preserved consciousness to native cardiac output. No measured cerebral flow is reported.
- The ledger’s “true ventricular arrhythmia” and “two overlapping signals” can coexist. Retain them as initial hypotheses, without marking either categorically wrong. Distinguish “A serious arrhythmia despite alertness” / « Arythmie grave malgré l’état d’éveil » from a claim of ongoing unrecognized arrest in an oriented patient. Treat the user’s confidence as reflection only. A single observation does not measure calibration. In the receipt, distinguish the ECG finding from its explanation. Use “At admission, the graft was in polymorphic VT at 220/min and the native heart was in sinus rhythm.” / « À l’admission, le greffon était en TV polymorphe à 220/min et le cœur natif en rythme sinusal. »
- For fidelity, remove unsourced time of day (“that night”, « cette nuit-là ») and any definite account of conversation, eye contact or a fall as charted observations. The evidence supports an awake, responsive first patient at reassessment and an alert, oriented second patient when the physician recorded the home tracing. Preserve the hook with “The tracing suggested VF. He was wide awake.” / « Le tracé évoquait une FV. Il était bien éveillé. » Keep the six-year interval. Avoid equating the publication year with the year of treatment.

## 002 — The Bullet With No Exit / La balle sans sortie

### 5. Fix the concealed scientific overstatement and spoiler in the receipt. [B1]

Reproduce by filling all three ledger fields before opening the pelvic film, then continue to the review of Monday’s CT. The receipt in scene 02 says “Documented mechanism” / « Mécanisme documenté » and gives away retrograde travel and the pulmonary outcome. Neither movement was filmed. The timing of the second movement is unknown. Replace this receipt in both languages, including restored sessions, with only the evidence available at this point.

**EN** “What the images show so far — Monday’s CT shows the bullet in the right atrium. On Tuesday’s X-ray it projects over the right pelvis. The film alone can’t tell us whether it’s inside a vessel.”

**FR** « Ce que montrent les images à ce stade — Lundi, le scanner montre la balle dans l’oreillette droite. Mardi, elle se projette sur la moitié droite du bassin. La radiographie seule ne permet pas de dire si elle est dans un vaisseau. »

Keep the reader’s own selection identifiable. No mechanism, direction, week-three site, operation or lung spoiler before the appropriate reveal. In the risk choices, “Vascular or distal migration” currently becomes « Lésion vasculaire ou à distance ». Use “Possible intravascular migration” / « Possible migration intravasculaire » or an equivalent pair. Preserve uncertainty. Align “Delayed mediastinal injury” and « Lésion médiastinale occulte » as “Occult mediastinal injury” / « Lésion médiastinale occulte » if retaining that hypothetical distractor. Keep the items as learner concerns, never new diagnoses.

### 6. Correct the chest film and evidence levels in every scene. [B1, B2]

- Homepage cards currently say “the chest X-ray is empty” / « la radio du thorax est vide ». The film showed a right hemothorax. Use “The chest X-ray shows a right hemothorax. No bullet. A chest tube drains 400 mL of blood. Where would you look next?” / « La radio du thorax montre un hémothorax droit. Aucune trace de la balle. Le drain évacue 400 mL de sang. Où la chercheriez-vous ? » Keep the clinical order clear on share cards. “Never came out” should refer to the absence of an exit wound at presentation.
- Scene 01. Keep the recorded dates, age, wound, vitals and chest-tube volume. Preserve right-sided laterality in the image and legend. Keep “projects over the right pelvis” when describing the film. Do not infer the specific vein on Tuesday. Use « hôpital universitaire » or « hôpital d’enseignement » for the teaching hospital if local CHU status cannot be verified.
- Scene 02. The first CT was reviewed later. The authors suggest spontaneous sealing of an atrial wound. Keep the conditional, including in the finale. The transatrial entry, gravity as a contributor and transit mechanism remain reconstructions. No observed sealing, measured speed, posture or individual trigger. The report describes a falling projectile during celebratory gunfire.
- Scene 03. Drainage ceased and the tube was removed after five days. In French avoid assigning a precise time to cessation. Use « Le drainage a cessé. L’équipe a retiré le drain au bout de cinq jours. » At three weeks, CTA showed the projectile adjacent to the iliac arteries and outside the arterial tree, most likely in the right internal iliac vein. The detailed case and Fig. 1e qualify the location despite stronger abstract wording. Preserve that qualification, including in BNE-04, map, accessible text and narrated route. Say “no evidence of vascular occlusion” / « aucun signe d’occlusion vasculaire ». BNE-05 currently asserts there was no occlusion. The authors could not exclude partial obstruction.
- Preserve the unscored discussion. The team recommended surgery, the patient declined and left. Catheter retrieval was unavailable locally. Planned surveillance was a discussion option only. Do not invent a follow-up plan, patient motive or medical advice to discharge. Avoid making the later outcome prove that surgery was the only reasonable answer. If summarizing the review, add the compact qualification “The review covered acute cases and excluded migration after discharge.” / « La revue portait sur les cas aigus et excluait les migrations après la sortie. » Use Bakir for this patient’s late return. Attribute the recommendation to recheck location immediately before surgery to Bakir. Russell says updated imaging may help after a delay.
- Scene 04. The new CT localized a projectile in the left pulmonary arterial tree supplying the lower lobe. Separate radiological localization from the basal branch identified at surgery. The French caption « Artère lobaire inférieure gauche » can imply a single precise arterial segment. Prefer “Pulmonary artery branch supplying the left lower lobe” / « Branche artérielle pulmonaire du lobe inférieur gauche ». Use “Three months later, imaging showed…” / « Trois mois plus tard, le scanner a montré… ». No claim it moved exactly three months later. Symptoms alone were nonspecific.
- Scene 05. Retain urgent left thoracotomy, the .36-caliber projectile, removal from a basal branch of the left pulmonary artery, departure from hospital four days later and stability at the two-month visit. Replace “he goes home” / « il rentre chez lui » after surgery with “he leaves hospital” / « il quitte l’hôpital » unless a destination is sourced. Preserve the two-pass ending under a clear reconstruction qualifier. Evidence mode shows locations only. Route mode can show inferred arrows and the likely second passage. Label the open pelvic ring as probable even in the animation and accessible description. The Tuesday projection and week-three CTA have different precision. Avoid a solid, confirmed venous endpoint or movement on an exact date.

### 7. Clarify the anatomy and the evidence trail. [B1–B5]

Replace the one-vein shortcut in scene 02 and its caption. “Blood from the pelvis reaches the right atrium through the iliac veins and the inferior vena cava (IVC).” / « Le sang du bassin rejoint l’oreillette droite par les veines iliaques puis la veine cave inférieure (VCI). » Preserve the question on flow direction. Before the choice use “The iliac veins, the inferior vena cava and the right atrium are connected. Which way does the blood normally flow?” / « Les veines iliaques, la veine cave inférieure et l’oreillette droite communiquent. Dans quel sens le sang circule-t-il normalement ? » Reserve the directional wording above for feedback.

For the inferred route, use the correct sequence in narrative, dashed paths, focus order, playback and accessible alternatives. In the normal anatomy shown, the right internal iliac vein joins the external iliac to form the common iliac. The paired common iliac veins form the IVC. Keep the pelvic marker on the patient’s right internal branch, separate from the external branch and the arterial tree.

- Retrograde hypothesis — right atrium → IVC → right common iliac vein → probably right internal iliac vein.
- Antegrade hypothesis — right iliac venous system → IVC → right atrium → right ventricle → pulmonary trunk → left pulmonary artery → basal branch supplying the left lower lobe. No left ventricular transit or shunt is required. The direction follows normal flow. A pulmonary arterial endpoint is compatible with venous bullet embolism.

Keep the map schematic. Modify only erroneous geometry or labels. Verify each frame stops at the correct site, including reduced-motion mode. Explicitly distinguish the probable pelvic vessel from directly observed regions. The evidence-only SVG description should mention the Tuesday film if it currently skips straight to week three.

## Sources, attribution and public corrections

- Issue 002’s initial errata entry groups Bakir and Russell together under CC BY 4.0. Bakir’s case is CC BY 4.0. Russell’s review is CC BY-NC 4.0. Correct the current attribution, including the distinction between the underlying case and contextual review. Append a dated clarification alongside the historical entry. Use separate source links. Do not apply one shared licence to all cited papers or label the review as the original clinical case.
- The NHLBI page currently says it was updated 25 June 2025. The ledger’s 2023 label should be checked against the linked version. Use “last updated” / « mise à jour » for that date. Avoid changing the two separate StatPearls chapter dates, which are distinct. Keep the AHA adult BLS and ALS references visible wherever the public ledger purports to list all guidance used in 001. Distinguish clinical reports, reviews, recommendations and anatomy references.
- Keep Figure 1 of Zernikow as the home tracing, Visual Summary as the admission example, Figure 2 as the post-conversion ECG and Hospital Course as the source of the later VF event. Bakir Fig. 1a–e shows the early imaging, Fig. 2 the late chest finding and extraction, Fig. 3 the proposed path. Keep the clinical articles’ original titles and identifiers in citations.
- Update WA-01 through WA-05 and BNE-01 through BNE-08 only as necessary. Label observations and inferences separately where a line contains both. Record paired EN/FR corrections in the existing format, with actual correction dates and next versions under the project’s convention. Preserve historical records, including the WA-05 claim that the unsupported bands had already been removed. Explain that one conditional caption remained. Do not backdate, issue a fake review certification or create duplicate entries if already fixed. Publish no new “verified” label.
- Keep issue 001’s “next issue” area from claiming that 002 has yet to appear. If stale, point it to the already published localized 002 page or use the existing generic next-issue copy. Leave the mailing integration alone.

## Acceptance checks before handing back

Use the repository’s existing tools. Add small regression tests where practical, using temporary clean browser profiles. Do not rewrite the reader’s prior selections or collect analytics. If a stale stored explanation exists, regenerate just that feedback from current content. Preserve language-independent answer identifiers.

1. Build and run the production preview. Test all four routes, both ledgers and both homepage cards. Check at desktop and phone widths, keyboard navigation and reduced motion. Record actual results, including failures or coverage gaps.
2. For 001, open all notes. Exercise each first choice, every A/B/C waveform choice, both skips and a completed and empty ledger. Inspect the post-reveal text after transitions. Toggle single lead, 12 leads, combined, donor, native and every available precordial focus. Test an existing diagram deep link. Verify captions, accessible names, titles, SVG text, waveform captions and receipts. Confirm admission VT, later in-hospital VF, then discharge in both languages.
3. For 002, run the five scenes with and without a completed ledger. Explicitly test the early receipt with “Migrated beyond the chest” + “Vascular or distal migration” or the translated equivalents + moderate confidence. Check it before answering the blood-flow question. There must be no reveal of the route or final pulmonary location there. Try both answers and the skip/reveal control on each decision, change answers, replay the route and switch back to evidence mode. Confirm side labels, open-ring uncertainty, the second CT, surgery and follow-up.
4. On both cases reload mid-story, switch EN ↔ FR, restart, use back/forward and check old saved selections. Verify sources, plain text, AMA and BibTeX output, internal anchors and exports. Check the rendered share strings without posting, submitting forms or emailing anyone.
5. Search current source and generated pages for stale variants, including different dashes, spaces and entities in 5–15 Hz, “5 to 15 Hz”, « 5 à 15 Hz », “after discharge” near the VF claim, « après sa sortie », “that night”, « cette nuit-là », “documented mechanism”, « mécanisme documenté », “in proportion to proximity”, “empty”, « est vide », “CHU” and both incorrect shared-licence formulations. Review hits by context. Do not erase dated history, unrelated valid references to discharge, or the supported 150/40 Hz discussion. Inspect graphical assets for baked-in captions.
6. Return a concise table with files changed, finding, EN/FR before and after, source section, test status and any item for clinician review. Distinguish implemented corrections from suggested refinements. Include the build commands, any limitations and preview instructions. Do not claim that any unexecuted branch passed.

## Evidence to open and use

- **W1** — [Abdelghani et al., Heart Views, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/), Case 1, pp. 134–135. Only the first patient in this paper is used. Its separate contrast-injector case is unrelated to the transplant recipient.
- **W2** — [Zernikow et al., JACC Case Reports, 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/), [publisher DOI](https://doi.org/10.1016/j.jaccas.2026.107732). Read the Visual Summary p. 2, Fig. 1, In-Hospital Management and Fig. 2 p. 3, Hospital Course and Electrophysiological Principles p. 4. The discharge sentence follows the VF event.
- **W3** — [Kligfield et al., ECG standardization Part I, JACC, 2007](https://doi.org/10.1016/j.jacc.2007.01.024), PMID 17349896. See the high-frequency response and clinical implications of the 40 Hz cutoff.
- **W4** — [AHA 2025, Part 7, adult BLS](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support), recognition of arrest by health care professionals.
- **W5** — [AHA 2025, Part 9, adult ALS](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support), defibrillation and recommendations for polymorphic VT.
- **W6** — [NCBI Bookshelf, ECG fundamentals](https://www.ncbi.nlm.nih.gov/books/NBK549803/), precordial electrode locations. Use with W3 for schematic orientation.
- **B1** — [Bakir, Othman and Taha, The Cardiothoracic Surgeon, 2020](https://link.springer.com/article/10.1186/s43057-020-0017-5), Case presentation, Figs. 1–3, Discussion, Conclusions and Rights and permissions. The abstract supplies the three-week time point. Detailed text and Fig. 1e supply the qualifier on the pelvic vein.
- **B2** — [Russell et al., Trauma Surgery & Acute Care Open, 2024](https://tsaco.bmj.com/content/9/1/e001390), [full paper](https://tsaco.bmj.com/content/tsaco/9/1/e001390.full.pdf). Check Methods, management and follow-up discussion p. 8 and Open access p. 9. The review excluded delayed migration after index discharge.
- **B3** — [NHLBI, How Blood Flows through the Heart](https://www.nhlbi.nih.gov/health/heart/blood-flow), normal right-heart pathway.
- **B4** — [NCBI Bookshelf, Anatomy, Abdomen and Pelvis, Veins](https://www.ncbi.nlm.nih.gov/books/NBK554574/), iliac anatomy.
- **B5** — [NCBI Bookshelf, Inferior Vena Cava](https://www.ncbi.nlm.nih.gov/books/NBK482353/), caval course and tributaries.

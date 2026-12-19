# The Impossible Case · False Signals 01 · English and French

Implement this editorial revision in the current Astro project for readimpossiblecase.com. Make the edits, build the project and verify both languages. Work from the latest source and preserve pending edits, including performance improvements. Change the shared source or locale data that generates each page. Leave generated output, hosting configuration and unrelated work alone.

The Issues challenge clinical assumptions. False Signals asks what the instruments can actually tell us. Let that connection emerge through the writing. The reader should encounter a clinical puzzle, explore an independent model, then return to the same patient for the answer. Make the experience feel like one short story. Use the copy below without the EN and FR labels. Reuse existing elements, spacing and typography. Add no panel, badge, menu item, quiz, modal, unlock step, new animation, dependency or network request. The clinical ending must remain readable without operating the simulator. Keep the existing optional details and Sources disclosures. All tables below are instructions for the developer. Only the existing fallback table belongs on the website.

## 1. Preserve the homepage and the connection to Issue 001

On `/` and `/fr/`, retain the current single feature and its localized destination. Keep the same card on the series index. Do not repeat any of these lines elsewhere on the card.

**EN**

- False Signals · 01
- The *85%* Ceiling
- Can you halve the fraction of hemoglobin carrying oxygen without changing the reading?
- *When the diagnostic trap is built into the monitor itself.*
- Inspect the signal →

**FR**

- Faux Signaux · 01
- Le plafond des *85 %*
- Peut-on diviser par deux la fraction d’hémoglobine oxygénée sans que la valeur affichée ne bouge ?
- *Quand le piège diagnostique est inscrit dans le moniteur lui-même.*
- Inspecter le signal →

Retain the existing italic clearance of approximately 0.06em after the percentage. Check the loaded font before changing CSS. Keep the percentage together in French. Preserve the existing #101114 ground, #f5f2e9 ink, #ff9139 accent, Fraunces, DM Sans and monospace styles. Preserve the current waveform, colours and restrained visual hierarchy.

On `/wide-awake/` and `/fr/wide-awake/`, reuse the single post-reveal link in `#pillar-bridge`. Preserve its placement and destination. The current description mentions falling oxygen delivery, which the simulation does not calculate. Replace the description with the short question below. Use the existing inline title and description spans, and update any localized script that rewrites them. Render each bridge once, after the final reveal.

**EN** · False Signals · 01 — The 85% Ceiling. What can a steady pulse oximeter reading hide?

**FR** · Faux Signaux · 01 — Le plafond des 85 %. Que peut masquer une SpO₂ stable ?

## 2. Give the series a clear editorial purpose

On `/false-signals/` and `/fr/faux-signaux/`, replace only the introduction beneath the series title. Preserve the single existing entry and its illustration. Keep the series name and numbering. Omit extra branding, explanatory labels, placeholders and future entries.

**EN** · We trust the monitor because it measures what we cannot see. But what happens when the measurement itself becomes the diagnostic trap?

**FR** · Nous faisons confiance au moniteur parce qu’il mesure ce qui nous échappe. Mais que se passe-t-il lorsque la mesure elle-même devient le piège diagnostique ?

## 3. Open Entry 01 with the documented patient

Apply the rest of this revision to `/false-signals/the-85-percent-ceiling/` and `/fr/faux-signaux/le-plafond-85/`. Keep the titles, URLs, optical illustration and working language switch.

Replace the current 290 mmHg vignette entirely. Keep the question about halving oxygenated hemoglobin on the cards. On the entry page, use the two existing text slots for the clinical story and its question so the reader gets one opening hook. Put the clinical paragraph in the existing introductory text below the title and the question in the existing `.vignette` slot immediately before the model. Do not add a heading or a second story block.

**EN**

Minutes after a transesophageal echocardiogram, a 73-year-old man turns blue and becomes confused. His SpO₂ is 76% on room air. With intermittent bag ventilation and 100% oxygen, it rises to 85%. His arterial blood gas shows a PaO₂ of 185 mmHg.

How can those two numbers coexist?

**FR**

Quelques minutes après une échocardiographie transœsophagienne, un homme de 73 ans devient cyanosé et confus. Sa SpO₂ est de 76 % à l’air ambiant. Sous ventilation intermittente au ballon avec de l’oxygène à 100 %, elle remonte à 85 %. La gazométrie artérielle indique une PaO₂ de 185 mmHg.

Comment ces deux valeurs peuvent-elles coexister ?

Place a single linked superscript for the case report after the last clinical sentence. Keep the question visually clean. The report describes a rise to 85%. Avoid claiming that the reading was fixed there, that the blood gas and monitor were recorded at exactly the same instant, or that the probe malfunctioned.

## 4. Make the simulation unmistakably independent

Use the existing teaching notice once, just above the instrument and its static fallback. Keep it visible in small type. Remove the old dashed-curve caption. All other technical qualifications belong in the existing model details.

**EN** · Independent teaching model · Simulated values only · No clinical use

**FR** · Modèle pédagogique indépendant · Valeurs simulées · Aucune utilisation clinique

Keep the working equations, slider ranges, starting state, numeric presets, language handoff, share links, pause, reduced motion, colours and keyboard support. Preserve the existing state keys. Do not fit the simulation to the patient. A fresh visit starts at 97% on the simulated probe. Honour valid linked states.

Rename the three presets consistently in buttons, accessible text, the fallback table and references throughout both editions. Use the following table as an implementation guide only.

| MetHb, functional sO₂ | English | Français |
|---|---|---|
| 1%, 98% | Baseline | Départ |
| 38%, 100% | Test mixture | Mélange test |
| 50%, 60% | Low sO₂ | sO₂ basse |

These controls specify a mixture. There is no room-air setting, benzocaine dose or drug response. Keep the variable names accurate and accessible. Reserve the exposure, diagnosis and actual MetHb result for the bedside ending. Keep “Co-oximetry” / “Co-oxymétrie” on the toggle. Replace the existing panel subtitle with “Simulated fractions from the sliders” / “Fractions simulées à partir des réglages”. The panel shows the known composition. A two-wavelength ratio alone cannot recover all three fractions.

### Fix the chart and feedback in place

- The current warning follows **functional sO₂ < 70%**. The dashed part of the calibration curve instead follows **modeled SpO₂ < 70%**. These disagree in 1,193 of 3,621 states in each edition. At 50% MetHb and 60% sO₂ the marker correctly reads 81.1%. Keep the warning tied to the input. Draw one continuous conversion curve over the current domain, without a clinical boundary. Preserve the R = 1 and 85% guides, the 70% tick, the marker and the distinct dashed infrared trace. Only the calibration curve loses its dashed segment.
- Retitle the chart “Model SpO₂ vs R” / “SpO₂ simulée selon R”. Give the leftmost tick room inside the SVG viewBox. Keep its accessible description and live values in sync. Replace the existing conditional warning, including the screen-reader announcement, with the sentence below. For the static table, associate the same caveat only with the last row, using its existing caption or note.

**EN** · Functional saturation is below 70%, outside the range typically studied in pulse oximeter accuracy tests.

**FR** · La saturation fonctionnelle est inférieure à 70 %, en dehors de la plage habituellement étudiée pour évaluer la précision des oxymètres.

- Show the whole-number probe and the one-decimal detail rounded independently from full precision. Derive both signed differences from raw percentages, then round once to tenths of a percentage point, halfway away from zero. Format the signed tenths with the locale’s decimal separator, the correct point unit and no signed zero. Direct binary `.toFixed(1)` on the raw difference mishandles 14 ties per language under this rule. For the current integer slider grid, a tested display-only implementation is `Math.sign(x) * Math.floor(Math.abs(x) * 10 + 0.5 + 1e-9)` for a raw point difference x. Normalize zero and format that integer divided by 10. Keep the tolerance out of the physics. An exact decimal implementation is also fine.
- Keep the five-point accent purely visual. Use the same displayed tenths for the text and colour, `abs(deltaFractionalTenths) >= 50`. This resolves the 3%, 64% state that displays +5.0 without the accent. Never label this comparison a clinical saturation gap, an alarm or a diagnostic cutoff.
- Keep one short contextual line in the open panel. Drive it from the true input state, never a rounded display of 85%. Use the same localized sentence for assistive technology. At 50%, 85%, give the comparison explicitly so a reader opening a direct link understands it. At 0% MetHb qualify the equivalence with “in this model” / “dans ce modèle”. Preserve the guided 85% experiment and its button states. In other states avoid saying the visible integer is higher or lower when it rounds to the same number. The two signed differences already convey direction.

| Existing feedback slot | English | Français |
|---|---|---|
| 50%, 85% | FO₂Hb is 42.5%, half the 85% at zero MetHb. The probe reads 85% in both mixtures. | La FO₂Hb vaut 42,5 %, soit la moitié des 85 % obtenus sans MetHb. L’écran affiche 85 % dans les deux cas. |
| Other states at 85% sO₂ | Move MetHb. FO₂Hb changes while R stays at 1. | Faites varier la MetHb. La FO₂Hb change, mais R reste égal à 1. |
| Test mixture | The probe reads 88%. Only 62% of total hemoglobin carries oxygen. | Le capteur affiche 88 %. L’oxyhémoglobine ne représente que 62 % du total. |
| Low sO₂ | The probe reads 81%. Only 30% of total hemoglobin carries oxygen. | Le capteur affiche 81 %. L’oxyhémoglobine ne représente que 30 % du total. |
| Other states without MetHb | In this model, functional saturation and FO₂Hb agree when MetHb is absent. | Dans ce modèle, en l’absence de MetHb, la saturation fonctionnelle et la FO₂Hb coïncident. |
| Remaining states | At a functional saturation of {S}, the oxyhemoglobin fraction is {F}. | Pour une saturation fonctionnelle de {S}, la fraction d’oxyhémoglobine est de {F}. |

Use localized percentages for {S} and {F}. Reuse the numerical formatter across the instrument, accessible text and static output. Preserve French decimal commas and nonbreaking spaces before percent signs. Keep URL parameters numeric and language-neutral. Preserve the fallback sentence that holds functional sO₂ at 85% while MetHb rises from 0% to 50%. FO₂Hb falls from 85% to 42.5% while the display stays at 85%. This halves a fraction in a model. Do not claim a measured halving of blood oxygen content or delivery in the patient.

## 5. Let the experiment explain the mechanism

Keep “Three forms, one ratio” / “Un seul rapport pour trois formes”. Replace the existing five paragraphs in place, retaining linked superscripts. Keep the narrative readable without touching a slider. No additional visible formulas, references panel or second case.

**EN**

With every heartbeat, arterial blood volume in the fingertip changes. A conventional two-wavelength pulse oximeter divides the pulse amplitude by the steady signal at each wavelength. It divides the red result by the infrared result. That leaves one number, R.

With just oxyhemoglobin and deoxyhemoglobin, knowing one fraction tells you the other. The probe uses a calibration curve to estimate functional saturation. Add a third form, methemoglobin (MetHb), and different mixtures can give the same R.

When iron in a heme group changes from Fe²⁺ to Fe³⁺, that site can no longer bind oxygen. In this model, MetHb contributes equally to both signals. As its share rises at a fixed functional saturation, R tends toward 1. At R = 1, the display reads 85%. The surprise is that the reading can approach that “ceiling” from either side.

Look at the test mixture. All the hemoglobin still able to bind oxygen is saturated. Functional saturation is 100%. But MetHb makes up 38% of the total. The fraction of all hemoglobin carrying oxygen, FO₂Hb, is only 62%. The probe reads 88%.

Now hold MetHb at 50% and lower functional saturation from 100% to 60%. The display falls from 87% to 81%. FO₂Hb falls from 50% to 30%.

**FR**

À chaque battement, le volume de sang artériel varie au bout du doigt. À chacune de ses deux longueurs d’onde, l’oxymètre de pouls classique rapporte l’amplitude du signal pulsatile à sa composante continue. Il divise le résultat obtenu dans le rouge par celui obtenu dans l’infrarouge. Il reste un seul nombre, R.

Avec seulement deux formes, l’oxyhémoglobine et la désoxyhémoglobine, connaître une fraction suffit pour déduire l’autre. L’oxymètre estime la saturation fonctionnelle grâce à une courbe d’étalonnage. Ajoutez une troisième forme, la méthémoglobine (MetHb), et plusieurs mélanges peuvent donner le même rapport R.

Quand le fer d’un hème passe de Fe²⁺ à Fe³⁺, ce site ne peut plus fixer l’oxygène. Dans ce modèle, la MetHb contribue autant aux deux signaux. À saturation fonctionnelle constante, plus sa proportion augmente, plus R tend vers 1. À R = 1, l’écran affiche 85 %. La surprise, c’est qu’on peut se rapprocher de ce « plafond » en montant comme en descendant.

Prenez le mélange test. Toute l’hémoglobine encore capable de fixer l’oxygène est saturée. La saturation fonctionnelle est de 100 %. Mais la MetHb représente 38 % du total. L’oxyhémoglobine ne représente donc que 62 % de l’hémoglobine totale. C’est la FO₂Hb. L’oxymètre affiche 88 %.

Fixez maintenant la MetHb à 50 % et abaissez la saturation fonctionnelle de 100 à 60 %. L’écran passe de 87 à 81 %. La FO₂Hb passe de 50 à 30 %.

Cite Chan for the optical principle, Zijlstra for the spectral effect and Haymond for the definitions. Keep empirical observations separate from the illustrative numbers. The final two paragraphs describe the simulation. Ensure the fallback table and experiment still make those examples understandable with scripting disabled.

### Keep the technical limits inside the existing disclosure

Retain the current equations, coefficient table if present, the explanation of illustrative weights and empirical device calibration. Define the denominators alongside the current equations, with no new expandable section. Functional sO₂ = O₂Hb / (O₂Hb + HHb). FO₂Hb = O₂Hb / total Hb in the same units. Only O₂Hb, HHb and MetHb are included here. Other species such as COHb, affinity changes, perfusion, motion and noise are outside this model. The optical weights are illustrative, with no measured extinction coefficients or device fit.

Replace the loose description of shared gain, clinical convergence and validation with concise text in the existing detail slots. Keep Barker and Zijlstra linked at their respective claims. Leave the old “crossover near 70%” number out of reader copy. Zijlstra described a change in the direction of error in a human spectral analysis. That is distinct from the accuracy-testing range, the patient's MetHb and the model's 85% point.

**EN**

The traces show relative pulse amplitudes. Each pair shares one scale, reset for each mixture. The 74 bpm rhythm is illustrative. The curve assumes two forms of hemoglobin. R = 1 gives exactly 85% by design. Rounding can also produce an 85% display.

Real devices vary. Barker and colleagues observed a plateau of 84–86% with three oximeters in five anesthetized dogs breathing 100% oxygen. Zijlstra’s analysis of human blood spectra found that the direction of error depended on oxygen saturation. This model has no clinically validated range.

Differences are calculated before rounding. Orange marks a displayed difference of at least five percentage points between simulated SpO₂ and FO₂Hb. It has no diagnostic significance. Functional saturation is set independently of inspired oxygen. The model cannot predict PaO₂, blood oxygen content, tissue oxygen delivery or treatment response.

**FR**

Les tracés montrent les amplitudes relatives des pulsations. Une même échelle s’applique aux deux tracés et s’ajuste à chaque mélange. Le rythme de 74 battements par minute est fictif. La courbe suppose deux formes d’hémoglobine. Par construction, R = 1 donne exactement 85 %. L’arrondi peut aussi donner un affichage à 85 %.

La réponse varie selon l’appareil. Barker et ses collègues ont observé un plateau de 84 à 86 % avec trois oxymètres chez cinq chiens anesthésiés respirant de l’oxygène à 100 %. D’après l’analyse de Zijlstra sur les spectres d’absorption du sang humain, le sens de l’erreur dépendait de la saturation en oxygène. Aucune plage de ce modèle n’a été validée en clinique.

Les écarts sont calculés avant arrondi. L’orange signale un écart affiché d’au moins cinq points de pourcentage entre la SpO₂ simulée et la FO₂Hb. Ce repère n’a aucune valeur diagnostique. La saturation fonctionnelle se règle indépendamment de la fraction inspirée en oxygène. Le modèle ne prédit ni la PaO₂, ni le contenu du sang en oxygène, ni l’apport d’oxygène aux tissus, ni la réponse au traitement.

Relabel the existing FDA link “Reference saturation range for accuracy testing · FDA, p. 18” / “Plage de saturation de référence pour les essais de précision · FDA, p. 18”. Keep https://www.fda.gov/media/162986/download#page=18. It documents a conventional testing range of 70–100% reference SaO₂. Do not imply clinical accuracy in dyshemoglobinemia anywhere in this range.

## 6. Return to the patient once

At the end of the mechanism section, keep the existing “At the bedside” / “Au lit du patient” heading. Replace its paragraph with the following two short paragraphs. No extra takeaway box, monospace rule, treatment algorithm or dosing. Link the patient paragraph to the case report. Keep the existing clinical references on the interpretation and takeaway.

**EN**

His arterial blood was chocolate brown. Methemoglobin accounted for 70% of his hemoglobin. His throat had been sprayed with benzocaine before the procedure. Within 15 minutes of receiving methylene blue, his cyanosis and confusion began to ease.

His PaO₂ of 185 mmHg reflected the partial pressure of oxygen dissolved in arterial plasma. The probe estimated 85% from a light ratio altered by MetHb. A high PaO₂ can coexist with a severe loss of oxygen-carrying capacity. Persistent cyanosis despite oxygen warrants urgent assessment. If you suspect methemoglobinemia, request blood co-oximetry to measure MetHb. SpO₂ alone cannot establish the diagnosis or its severity.

**FR**

Le sang artériel était brun chocolat. La méthémoglobine représentait 70 % de son hémoglobine. Avant l’examen, le patient avait reçu une pulvérisation de benzocaïne dans la gorge. Dans les quinze minutes suivant l’administration de bleu de méthylène, la cyanose et la confusion ont commencé à régresser.

La PaO₂ de 185 mmHg correspondait à la pression partielle de l’oxygène dissous dans le plasma artériel. L’oxymètre affichait 85 % à partir d’un rapport de signaux modifié par la MetHb. La PaO₂ peut rester élevée alors que la capacité du sang à transporter l’oxygène chute. Une cyanose persistante malgré l’oxygène impose une évaluation urgente. En cas de suspicion de méthémoglobinémie, demandez une co-oxymétrie sanguine pour mesurer la MetHb. La SpO₂ seule ne permet ni de poser le diagnostic ni d’en évaluer la gravité.

The case report also mentions topical lidocaine. Keep the statement about documented benzocaine exposure without claiming that it was the only agent administered or the proven sole cause. The report gives PaO₂ and MetHb from the same arterial sample. Reveal the MetHb result later in the story without implying a second draw. Avoid inferring functional sO₂, FO₂Hb, arterial oxygen content, tissue oxygen delivery or the patient’s exact inspired fraction from these readings. A saturation computed from PaO₂ alone cannot replace direct multiwavelength blood co-oximetry for suspected dyshemoglobinemia. Do not present 85% as a required threshold, imply recovery was complete at 15 minutes, or suggest delaying urgent care while verifying the reading.

## 7. Cite the real case and protect the reveal

Use the full report’s “Case presentation” for the patient facts. Append a single record to the existing Sources list in both languages. Use the next free reference ID, currently expected to be `#ref6`. Maintain the original article title in English with `lang="en"`. Reuse the site’s existing citation style. Use the DOI as the article link and the full text for verification. No raw URLs in the story.

**EN source label** · Opening vignette · Published case report

**FR source label** · Vignette d’ouverture · Cas clinique publié

Mir WAY, Shrestha DB, Reddy VK, Gaire S, Verda L. A Case Report of Acute Transient Encephalopathy Following a Trans-esophageal Echocardiography. *Cureus*. 2021;13(10):e18580.

- DOI — https://doi.org/10.7759/cureus.18580
- Full text — https://pmc.ncbi.nlm.nih.gov/articles/PMC8572029/
- PubMed — https://pubmed.ncbi.nlm.nih.gov/34760423/

Reuse this reference for the opener and the patient outcome. Keep the existing sources for pulse oximetry, the model and clinical recommendations, including Iolascon et al., https://doi.org/10.1002/ajh.26340. Keep the existing Chan, Zijlstra, Barker and Haymond DOI links. Cite the model itself for illustrative numerical results. Never attribute the arbitrary optical weights or the exact 85% identity to those studies. Add the new DOI once to the existing LearningResource citation array and any shared reference data. Ensure both superscripts open the existing Sources disclosure and reach the correct item. The existing citation handler targets links in `.body-text`. Include the new opening citation in the same handling and check ordinary anchor access with JavaScript disabled.

Check for previous edits and avoid duplicate citations or log entries. The original share description names the diagnosis. Replace the description in the entry’s metadata, Open Graph, Twitter, JSON-LD and any generated teasers drawing from that description. Preserve canonical URLs, hreflang and full citations. Keep genuine technical labels accessible inside the model.

**EN** · A pulse oximeter reads 85%. The blood gas shows a PaO₂ of 185 mmHg. Explore the two light signals behind a single number.

**FR** · L’oxymètre affiche 85 %. La PaO₂ est de 185 mmHg. Explorez les deux signaux lumineux à l’origine d’un seul chiffre.

Follow the existing public correction process for the replaced vignette. Use the actual release date and project versioning convention. Record the change once in each existing locale’s correction log. Do not add release banners, duplicate logs or fabricated version numbers.

**EN** · Replaced the opener with the case reported by Mir et al. (2021). Clarified the independent model, the 70% caution and how displayed differences are rounded.

**FR** · La vignette reprend le cas publié par Mir et al. (2021). Les limites du modèle indépendant, l’avertissement à 70 % et l’arrondi des écarts ont été précisés.

## 8. Regression tests for the simulator

These are engineering checks only. Do not publish this table, the audit counts or the reference formula. Use the existing test framework or a local script. Avoid a new dependency and avoid running the sweep on readers’ devices.

Check all 71 × 51 integer settings per locale against an independent reference. M and S are MetHb and functional sO₂ in percentage units. P is the simulated SpO₂ in percent before rounding. This closed form is algebraically equivalent to the current model. Keep the optical model in production.

```text
M = 0…70, S = 50…100
O = (100 − M) × S / 100
H = (100 − M) × (100 − S) / 100
R = (43 × O + 388 × H + 520 × M) / (100 × O + 65 × H + 520 × M)
W = 36005 × (100 − M)
K = 197600 × M
P = (W × S + 85 × K) / (W + K)
Δfunctional = P − S
Δfractional = P − O
```

Check O + H + M = 100, nonnegative species, a positive denominator and agreement with unrounded results to 1e−9. At M = 0, P = S. At S = 85, R = 1 and P = 85 for every allowed M. Otherwise P stays between S and 85 and approaches 85 as M increases. O is FO₂Hb in percent. Use exact rational expectations for rounding tests. Compare the two locales numerically after normalizing separators and spaces.

| M | S | Probe | P, one decimal | FO₂Hb (%) | Check |
|---:|---:|---:|---:|---:|---|
| 1 | 98 | 97 | 97.3 | 97.02 | Baseline, R ≈ 0.528 |
| 38 | 100 | 88 | 88.4 | 62 | Differences −11.6 and +26.4 points |
| 50 | 100 | 87 | 87.3 | 50 | Start of the second experiment |
| 50 | 60 | 81 | 81.1 | 30 | Input warning on, differences +21.1 and +51.1 |
| 0 | 85 | 85 | 85.0 | 85 | Equal normalized amplitudes |
| 50 | 85 | 85 | 85.0 | 42.5 | FO₂Hb halves, functional saturation is unchanged |
| 1 | 85 | 85 | 85.0 | 84.15 | +0.85 points becomes +0.9 |
| 3 | 85 | 85 | 85.0 | 82.45 | +2.55 points becomes +2.6 |
| 3 | 64 | 67 | 67.0 | 62.08 | Displayed +5.0 points activates the visual cue |
| 70 | 86 | 85 | 85.1 | 25.8 | Rounded 85, R ≈ 0.997, no exact equality claim |
| 70 | 100 | 86 | 86.1 | 30 | No forced match to the patient |

Verify the warning switches at S = 69 → 70, irrespective of P. In the original grid, 278 states with S ≠ 85 also show a whole-number 85. Keep the exact experiment tied to S = 85. Verify the live chart marker follows raw (R, P), the red/infrared pulse-height ratio matches R under one shared scale, and the three fraction bars and labels agree. At S = 85 the two traces must coincide without hiding the dashed infrared trace. Keep the animation independent of the patient’s pulse rate. Test changing state while paused and in reduced motion.

## 9. Verify the finished pages

Run the repository’s existing checks, including `npm run check:all` if defined, and a production build. Test the built pages at 390 px and 1440 px in English and French, plus a 320 px overflow check. Use the current project workflow. Keep the current hosting provider. Future issues, independent reviews and outcomes tracking are separate editorial work. Do not create placeholders, claim any physician endorsement or add engagement tracking.

1. Check the homepage, index, post-reveal link and entry in each language. Verify a single card, a single bridge, a single opening question and a single Sources record. Confirm the link from Issue 001 stays after the final reveal.
2. Confirm the published sequence of 76% → 85%, PaO₂ 185 mmHg and the reveal of 70% MetHb. Search the active entry variants, generated descriptions and fallbacks for the old 290 mmHg vignette and premature exposure labels. Preserve historical log entries.
3. Test both superscripts, all DOI destinations, keyboard navigation, the no-JavaScript table, reduced motion, preset selection, co-oximetry, the 85% experiment, pause, language switching with slider state and back navigation. Confirm the independent 38% MetHb preset still gives 88.4% modeled SpO₂ and 62% FO₂Hb, with appropriate French decimal commas.
4. Check sticky-header clearance, italic spacing, line wrapping, focus visibility, console errors and unexpected layout shifts. Preserve the current scroll and rendering optimizations. Do not submit real votes, forms or analytics during tests.
5. Report changed source files, checks actually run, any remaining issues and whether a deployment occurred. Keep the work scoped to this revision. Keep this revision local unless deployment is already explicitly authorized for this project.

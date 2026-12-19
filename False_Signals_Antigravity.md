# The Impossible Case · False Signals 01

Implement the following in the existing bilingual Astro + TypeScript checkout for https://www.readimpossiblecase.com. Deliver the section index and one working instrument per language. Make the edits, test the built site and report the result. Leave production deployment to Mohamed. Keep the existing working tree and unrelated changes intact.

If the companion False_Signals_Astro.zip is available, unpack it outside the checkout. Reuse its tested model, waveform, custom element, diagram, translations and assertions. Treat the standalone HTML as a visual reference. Keep the real site's layout, homepages, project config, package manager, fonts, SEO infrastructure, sitemap and test runners. Never copy the reference root redirect into the live project. This prompt is sufficient if the archive is unavailable.

## The experience

The visitor should discover one fact by touching the instrument. The same 85% reading can accompany two very different blood compositions. Keep the probes, sliders and readouts on screen for the reveal. No modal, score, instruction tour, audio alarm, fictitious patient, signup wall or extra exhibit.

| Element | English | Français |
| --- | --- | --- |
| Masthead | Issues · False Signals | Numéros · Faux Signaux |
| Topic | Pulse oximetry | Oxymétrie de pouls |
| Entry 01 | The 85% Ceiling | Le plafond des 85 % |
| Opening | Can you halve the fraction of hemoglobin carrying oxygen without changing the reading? | Peut-on diviser par deux la fraction d’hémoglobine oxygénée sans que la valeur affichée ne bouge ? |
| Experiment | Try the 85% experiment | Expérience à 85 % |
| Next action | Set MetHb to 50% | Passer à 50 % de MetHb |
| Observation | FO₂Hb has halved, from 85% to 42.5%. The probe still reads 85%. | La FO₂Hb a diminué de moitié, de 85 à 42,5 %. Le capteur affiche toujours 85 %. |
| Return | Return to 0% MetHb | Revenir à 0 % de MetHb |

Start in the room-air preset with the laboratory view closed. One quiet, underlined experiment action sets functional saturation to 85%, MetHb to 0%, and opens the co-oximetry comparison. The next press changes only MetHb to 50%. A third press restores 0%. Sliders remain live. Derive the caption and selected presets from the current values. Allow clearing the experiment by moving functional saturation or choosing any preset. Never hard-code the readout for this interaction.

## Routes and site fit

| Page | English | Français |
| --- | --- | --- |
| Index | `/false-signals/` | `/fr/faux-signaux/` |
| Entry | `/false-signals/the-85-percent-ceiling/` | `/fr/faux-signaux/le-plafond-85/` |

- Find the actual shared masthead, homepage anchor, mobile menu, localized routes, metadata helpers, content registry, feed policy and old HTML transforms first. Keep the current local translation of Issues and its working destination. Add the section beside it with active styling, no navigation numbers. Keep the logo, Instagram, language and other existing actions usable. Preserve all issue pages and their content, reading progress, chapter state, reveal behavior and corrections. Do not count an instrument as an issue.
- Use one typed entry record, one component per view, and one pure model shared across languages, tests, the curve and the fallback. Language switching preserves the corresponding route and, on an entry, the sliders and lab state with validated numeric fragment values. Ignore malformed or out-of-range state. Never send slider values to analytics or store clinical data.
- Section intro EN — “What happens when a bedside instrument meets something it cannot measure? Change one variable at a time and see what the monitor misses.”
- Section intro FR — “Que se passe-t-il quand un appareil rencontre un phénomène qu’il ne sait pas mesurer ? Faites varier un paramètre à la fois et observez ce qui échappe au moniteur.”
- Use one linked editorial row with the title, opening question, a finger-probe line drawing and “Explore the instrument” / “Manipuler le capteur”. No placeholders, duplicate feature, fake dates or automatic effects.
- Retain the exact site palette `#101114`, `#f5f2e9`, `#ff9139`. Reuse Fraunces for the title with italic 85%, DM Sans for reading, and tabular monospace for signals. Use fine rules and whitespace. Only the optical traces need red `#d65a5a` and slate blue `#7fa6c9`. Place a compact original longitudinal cutaway of a finger and clip with two labeled light paths and a detector beside the headline. On small screens put it before the explanation, after the controls.
- Author credit appears once in the footer only. Use “Interactive edition by Mohamed Hamadi” and “Édition interactive par Mohamed Hamadi” with the existing localized author link. Retain the canonical Person identity in machine-readable data. No header byline.

## Optical model

Create `src/lib/pulseOxModel.ts` without DOM, time or randomness. It is an illustrative Beer–Lambert-inspired mixture with arbitrary dimensionless weights. Real pulse oximeters estimate functional saturation using an empirically calibrated ratio of normalized pulsations. Do not call these weights measured extinction coefficients, in-vivo calibration, actual firmware, a clinical simulator or a source-derived fit.

```text
M = MetHb as percent of total Hb, 0 to 70
S = functional saturation in percent, 50 to 100
m = M/100
s = S/100
o = (1-m)*s                 # FO₂Hb
h = (1-m)*(1-s)             # FHHb
FMetHb = m
A660 = 0.43*o + 3.88*h + 5.20*m
A940 = 1.00*o + 0.65*h + 5.20*m
R = A660/A940
SpO2 = clamp(100*(3.88 - 0.65*R)/(3.45 + 0.35*R), 0, 100)
vsFunctional = SpO2 - S
vsFractional = SpO2 - 100*o
```

Derive the inverse from the same weights. Reject NaN, infinities and out-of-domain inputs. Use full precision until presentation. Here A represents a proxy for AC/DC in each channel. The measurement principle is R = (AC/DC)₆₆₀ / (AC/DC)₉₄₀. Two channels yield one independent ratio after eliminating a common scale. With three species that sum to one, two independent composition variables remain. A single ratio cannot identify both.

The choice of 3.88 makes both amplitudes equal at S = 85%, M = 0%. Equal MetHb weights then preserve equality at that S. The earlier value 3.85 maps R = 1 to 84.8806%, breaking the exact experiment. There is no artificial plateau, threshold, noise or rounding inside the engine. Even at M = 70%, the outputs at S = 100% and 60% are about 86.09% and 83.19%.

## One optical bench

1. Keep the large, whole-number finger-probe SpO₂ and R to three decimals visible. State “Teaching model · No clinical use” / “Simulation pédagogique · Aucune utilisation clinique”. Use amber for the displayed number only when |SpO₂ − FO₂Hb in percent| is at least five percentage points. Explain in Methods that this is a visual cue with no diagnostic significance.
2. One button expands simulated multiwavelength blood co-oximetry inline. Keep the plots visible. Show FO₂Hb, FHHb, FMetHb and a single proportional strip. This view reveals the model inputs. Real co-oximetry analyzes a blood sample at multiple wavelengths. A blood gas with only a calculated saturation cannot substitute for that measurement.
3. Display the two signed comparisons separately in percentage points. Use labels “SpO₂ − functional saturation” / “SpO₂ − saturation fonctionnelle” and “SpO₂ − FO₂Hb”. Show the model SpO₂ to one decimal here so the comparison makes sense. Calculate before rounding. Avoid calling either difference the clinical “saturation gap”. Show the direction of functional error in words.
4. Render synchronous high-DPI plethysmographic traces at 74 bpm, with rapid rise, modest reflected wave after a subtle notch and smooth runoff. Use solid red and dashed infrared on a shared baseline. Apply one common display gain to both, preserving A660/A940. For example, divide both amplitudes by their maximum. Keep both colors discernible at exact overlap. No independent autoscaling. No fabricated patient waveform.
5. On the right, draw the model curve by sampling the zero-MetHb model from S = 100% down to 50%. Use R from 0.4 to 2.7 because the low endpoint reaches 2.61212. Put SpO₂ from 50% to 100% on the vertical axis. Separate the R label from tick labels. Mark 1 and 85% with quiet guides. Use one marker for the exact current output. Dash the curve below 70% and label that region as extrapolation. Also show a short warning whenever the functional input falls below 70%, even if the displayed value is higher. The entire model is educational.
6. Two labeled native range inputs, step 1. “Methemoglobin” / “Méthémoglobine” sets M. “Functional saturation” / “Saturation fonctionnelle” sets S, the fraction of available oxygen-binding sites occupied. This is a controlled input. Never imply it sets inspired oxygen (FiO₂), predicts PaO₂, indicates total oxygen delivery or proves oxygen treatment futile.
7. Three presets only. Use these outputs for regression checks. They are synthetic examples. “After benzocaine” supplies clinical context and assumes full saturation of remaining available Hb. It makes no claim about the effect of an inspired oxygen dose.

| EN / FR | M | S | R | Model SpO₂ | FO₂Hb | SpO₂ − S | SpO₂ − FO₂Hb |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Room air / Air ambiant | 1% | 98% | 0.527510 | 97.32% | 97.02% | −0.68 | +0.30 |
| After benzocaine / Après benzocaïne | 38% | 100% | 0.863867 | 88.44% | 62% | −11.56 | +26.44 |
| Severe desaturation / Désaturation sévère | 50% | 60% | 1.156766 | 81.15% | 30% | +21.15 | +51.15 |

## Reading experience

Use the copy below, with linked superscript reference numbers and a compact references disclosure. Preserve the clinical distinctions. The title describes a tendency. Neither 85% nor any particular discrepancy diagnoses methemoglobinemia. Keep urgent assessment and confirmation with blood co-oximetry. No treatment doses or advice to withhold oxygen.

### English · Three forms, one ratio

A finger probe shines red and infrared light through a fingertip. With each beat, a little more arterial blood crosses the light path. The probe divides the pulsating part of each signal by its steady background, then divides the red result by the infrared result. That leaves one number, R. [1]

When oxygenated and deoxygenated hemoglobin are the only two forms present, knowing one fraction tells you the other. A manufacturer can map R to an estimate of functional saturation, SpO₂. Add a third form, methemoglobin (MetHb), and different mixtures can produce the same ratio. [1, 2]

When iron in a heme group is oxidized from Fe²⁺ to Fe³⁺, that site loses its ability to bind oxygen. Here, MetHb contributes equally to both signals. As its share rises, R moves toward 1. The simulated reading approaches 85% from either side. The title’s “ceiling” is a point of convergence. In a classic experiment with five dogs and three pulse oximeters, readings leveled off at 84–86% while the animals breathed pure oxygen. The exact response varies by device. [2, 3]

Try the benzocaine example. All the hemoglobin that can bind oxygen is saturated. That makes functional saturation 100%. But 38 of every 100 sites are unavailable, leaving just 62 oxygenated. Fractional oxyhemoglobin (FO₂Hb) counts all forms in the denominator. The probe reads about 88%, below the first value and above the second. [4]

Now hold MetHb at 50%. Lower functional saturation from 100% to 60%. The display barely moves, from 87% to 81%.

**At the bedside**

Persistent cyanosis or an unexpectedly low SpO₂ despite oxygen warrants urgent assessment. PaO₂ reflects dissolved oxygen in arterial blood and can remain normal or high. A saturation calculated from that pressure can look reassuring. After an oxidant exposure such as benzocaine, consider methemoglobinemia and request blood co-oximetry to measure MetHb using multiple wavelengths. The display alone cannot establish the diagnosis or severity. [4, 5]

### Français · Un seul rapport pour trois formes

Au bout du doigt, deux diodes émettent une lumière rouge et une lumière infrarouge. À chaque battement, un peu plus de sang artériel traverse le faisceau. Pour chaque signal, le capteur divise la composante pulsatile par la composante stable. Il rapporte ensuite le résultat du rouge à celui de l’infrarouge. Il reste un seul nombre, R. [1]

Si le sang ne contient que de l’oxyhémoglobine et de la désoxyhémoglobine, connaître une fraction suffit pour déduire l’autre. Le fabricant peut alors relier R à une estimation de la saturation fonctionnelle, la SpO₂. Avec une troisième forme, la méthémoglobine (MetHb), plusieurs mélanges donnent le même rapport. [1, 2]

Quand le fer de l’hème passe de Fe²⁺ à Fe³⁺, il ne peut plus fixer l’oxygène. Dans ce modèle, la MetHb contribue autant aux deux signaux. Quand sa proportion augmente, R tend vers 1. La SpO₂ se rapproche de 85 %, par le haut ou par le bas. Le « plafond » du titre est un point de convergence. Lors d’une expérience menée chez cinq chiens sous oxygène pur, trois oxymètres ont affiché un plateau entre 84 et 86 %. La réponse exacte dépend de l’appareil. [2, 3]

Prenez l’exemple de la benzocaïne. Tous les sites encore capables de fixer l’oxygène sont occupés. La saturation fonctionnelle atteint donc 100 %. Mais sur cent sites, 38 sont indisponibles. La fraction d’oxyhémoglobine (FO₂Hb), calculée sur l’ensemble des formes, vaut seulement 62 %. Le capteur affiche environ 88 %, entre ces deux valeurs. [4]

Fixez la MetHb à 50 %. Abaissez la saturation fonctionnelle de 100 à 60 %. L’écran passe seulement de 87 à 81 %.

**Au lit du patient**

Une cyanose persistante ou une SpO₂ anormalement basse malgré l’oxygène impose une évaluation urgente. La PaO₂ reflète l’oxygène dissous dans le sang artériel. Même si elle est normale ou élevée, la saturation calculée à partir de cette pression peut rassurer à tort. Après exposition à un oxydant comme la benzocaïne, évoquez une méthémoglobinémie et demandez une co-oxymétrie sanguine à plusieurs longueurs d’onde pour mesurer la MetHb. La SpO₂ seule ne permet ni de poser le diagnostic ni de juger de sa gravité. [4, 5]

## Evidence

1. Chan ED, Chan MM, Chan MM. [Pulse oximetry: understanding its basic principles facilitates appreciation of its limitations.](https://doi.org/10.1016/j.rmed.2013.02.004) Respir Med. 2013;107(6):789–799.
2. Zijlstra WG, Buursma A, Meeuwsen-van der Roest WP. [Absorption spectra of human fetal and adult oxyhemoglobin, de-oxyhemoglobin, carboxyhemoglobin, and methemoglobin.](https://doi.org/10.1093/clinchem/37.9.1633) Clin Chem. 1991;37(9):1633–1638.
3. Barker SJ, Tremper KK, Hyatt J. [Effects of methemoglobinemia on pulse oximetry and mixed venous oximetry.](https://doi.org/10.1097/00000542-198901000-00021) Anesthesiology. 1989;70(1):112–117.
4. Haymond S, Cariappa R, Eby CS, Scott MG. [Laboratory assessment of oxygenation in methemoglobinemia.](https://doi.org/10.1373/clinchem.2004.035154) Clin Chem. 2005;51(2):434–444.
5. Iolascon A, Bianchi P, Andolfo I, et al. [Recommendations for diagnosis and treatment of methemoglobinemia.](https://doi.org/10.1002/ajh.26340) Am J Hematol. 2021;96(12):1666–1678.

Use Barker for an animal observation, Zijlstra for measured human spectra, Chan for principles, Haymond for laboratory distinctions and Iolascon for clinical recommendations. Zijlstra’s spectral analysis reported a different crossover near 70%. Do not cite it for an exact 85% pivot. The 84–86% plateau in the Barker paper involved five anesthetized dogs and three devices under 100% inspired oxygen. Our 88.4% example is an independent illustration. The distinction belongs in the model notes when comparing the two. For the usual 70–100% performance range see [FDA, panel presentation, slide 18](https://www.fda.gov/media/162986/download#page=18).

Full equations, model assumptions, shared gain and limitations go in a single accessible disclosure below the prose. Use 58–66ch for the article. Use French typographic spacing, decimal commas, accents and translated accessible labels. The original article titles in the references can stay in English.

## Performance, access and integration

- Use a single animation loop, pause/resume, requestAnimationFrame, resize handling and high-DPI scaling. Stop offscreen, on page hide and on navigation. Avoid duplicate listeners across repeated Astro navigations. Reduced motion starts with three stationary beats. Input changes still redraw immediately, even while paused. No charting library, framework hydration, CDN, user tracking, upload or storage.
- At 1440px, keep both plots, large readout, two sliders and three presets near the top. At 390px keep reading, wave and controls together. Place the curve after controls. Support 320px, keyboard arrow keys, Home/End, visible focus, readable contrast, touch targets of at least 44px, a textual waveform description and one debounced live status. No animation-frame announcements. Color must have a redundant visual or text cue.
- Render the three preset rows with column headers directly from the pure model during the build. Include a localized `<noscript>` introduction. Show the fallback when the client fails to initialize too. Keep the explanation, references and 85% comparison usable without JS.
- Add static titles, descriptions, one canonical per route, correct HTML lang, reciprocal en/fr/x-default (English), Open Graph and Twitter metadata. Use the existing social image only if suitable. Use CollectionPage with one hasPart for each index and WebPage with a LearningResource for each entry. Reuse the real person ID, organization and schema conventions. Avoid invented clinical reviewers, publication dates or scholarly status.
- Include all four paths exactly once in the existing sitemap. Include only entries in RSS if that feed already includes non-Issue editorial work. Leave issue-only feeds unchanged. Extend the actual `verify-site.mjs` and `ic-seo/verify.mjs` as applicable. If `ic-seo/pages.mjs` shares a registry with a legacy author injector, separate verification from patching or explicitly skip these two new page kinds in that injector. The index needs CollectionPage and the entry WebPage. Preserve all prior checks, profile URLs and the single footer credit. Do not run a legacy issue-author regex against these pages.

## Acceptance

- Run a model test sweep over all 3,621 integer input combinations. Assert finite results, normalized fractions, shared gain, visible points, signed differences and strict monotone movement toward 85 from either side without crossing. Use tolerance 1e−9 for floating-point identity at M = 0 and for the exact pivot. Include the preset regressions at their displayed precision and invalid-input cases.
- Run the real site's `npm run check:all` or the equivalent supported package-manager command. Inspect the production build in English and French at 1440px and 390px. Test all four paths, home and Issues links, locale parity, preset changes, pause, lab reveal, script-free fallback, keyboard use, reduced motion, browser back, console, local assets, layout and overflow. Confirm both existing issues still work and retain their reading states.
- Return the modified and new files, commands and results, remaining limitations, and local preview URLs. Distinguish tests run here from tests in any reference package. Never report unrun checks as passed. No deployment.


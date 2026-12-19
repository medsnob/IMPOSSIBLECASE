import { cases, model, plotX, plotY, bpm, ppg, gains } from './pulseOxModel';
import { fmt } from './falseSignalsFormat';

export class PulseInstrument extends HTMLElement {
  private stop?: () => void;

  disconnectedCallback() {
    this.stop?.();
    this.stop = undefined;
  }

  connectedCallback() {
    if (this.stop) return;
    const fr = this.dataset.lang === 'fr';
    const { pct, n, signed } = fmt(fr ? 'fr' : 'en');
    const el = (id: string) => this.querySelector<HTMLElement>('#' + id)!;
    const input = (id: string) => el(id) as HTMLInputElement;
    const m = input('m');
    const s = input('s');
    const lab = el('lab');
    const toggle = el('labToggle');
    const experiment = el('experiment');
    const localized = document.querySelector<HTMLAnchorElement>('#fs-switch');
    const route = localized ? localized.getAttribute('href')!.split('#')[0] : '';
    const machine = this.querySelector<HTMLElement>('.machine')!;
    const point = this.querySelector<SVGCircleElement>('#point')!;
    const curve = this.querySelector<SVGSVGElement>('#curve')!;
    const canvas = el('strip') as HTMLCanvasElement;
    const pen = canvas.getContext('2d');
    if (!pen) return;

    const parameters = new URLSearchParams(this.dataset.state ?? location.hash.slice(1));
    function parse(key: string, min: number, max: number, fallback: number) {
      const v = parameters.get(key) ?? '';
      return /^\d{1,3}$/.test(v) && +v >= min && +v <= max ? v : String(fallback);
    }

    m.value = parse('m', 0, 70, 1);
    s.value = parse('s', 50, 100, 98);
    lab.hidden = parameters.get('lab') !== '1';

    const controller = new AbortController();
    const options = { signal: controller.signal };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduce.matches;
    let visible = false;
    let last = 0;
    let request = 0;
    let phase = 0;
    let timer = 0;
    let width = 0;
    let height = 0;
    let ratioGains = gains(model(+m.value, +s.value));

    // Unit-wave lookup avoids solving a new spline for every CSS pixel on every frame.
    const pulse = Float64Array.from({ length: 2049 }, (_, i) => ppg(i / 2048));

    function draw() {
      if (!pen || !width || !height) return;
      pen.clearRect(0, 0, width, height);
      const beats = reduce.matches || width < 410 ? 3 : 4;
      const steps = Math.ceil(width * 1.4);
      const same = Math.abs(ratioGains[0] - ratioGains[1]) < 0.025;
      for (const ch of [0, 1]) {
        pen.beginPath();
        pen.setLineDash(ch ? [6, 4] : []);
        pen.strokeStyle = ch ? '#7fa6c9' : '#d65a5a';
        pen.lineWidth = same && !ch ? 3.4 : 2.2;
        pen.lineJoin = 'round';
        for (let i = 0; i <= steps; i++) {
          const time = (i / steps) * beats + phase;
          const sample = pulse[Math.round((time - Math.floor(time)) * 2048)];
          const y = height - 9 - sample * (height - 19) * ratioGains[ch];
          if (!i) pen.moveTo(0, y);
          else pen.lineTo((i / steps) * width, y);
        }
        pen.stroke();
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const d = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.round(width * d);
      canvas.height = Math.round(height * d);
      pen?.setTransform(d, 0, 0, d, 0, 0);
      draw();
    }

    function tick(now: number) {
      if (last) phase = (phase + (Math.min(100, now - last) * bpm) / 60000) % 1;
      last = now;
      draw();
      request = requestAnimationFrame(tick);
    }

    function syncMotion() {
      cancelAnimationFrame(request);
      last = 0;
      el('motionText').textContent = paused ? (fr ? 'Animer' : 'Play') : 'Pause';
      el('motion').classList.toggle('stopped', paused);
      if (!paused && visible && !document.hidden) request = requestAnimationFrame(tick);
      else draw();
    }

    const update = (announce = true) => {
      const M = m.valueAsNumber;
      const S = s.valueAsNumber;
      const v = model(M, S);
      const val = (key: string, value: string) => {
        el(key).textContent = value;
      };

      for (const field of [m, s]) {
        const text = pct(field.valueAsNumber);
        field.setAttribute('aria-valuetext', text);
        field.style.setProperty(
          '--fill',
          (100 * (field.valueAsNumber - +field.min)) / (+field.max - +field.min) + '%'
        );
        val(field.id + 'Value', text);
      }

      ratioGains = gains(v);
      val('read', n(v.spo2));
      el('read').classList.toggle('three', Math.round(v.spo2) === 100);
      el('read').parentElement?.classList.toggle('highlight', Math.abs(v.vsFractional) >= 5 - 1e-10);
      val('ratio', 'R=' + n(v.R, 3));
      point.setAttribute('cx', String(plotX(v.R)));
      point.setAttribute('cy', String(plotY(v.spo2)));

      const optical = 'R = ' + n(v.R, 3) + ', SpO₂ ≈ ' + pct(v.spo2, 1);
      const comparison =
        S === 85
          ? fr
            ? 'amplitudes égales'
            : 'equal amplitudes'
          : S > 85
            ? fr
              ? 'amplitude rouge plus faible'
              : 'smaller red pulse'
            : fr
              ? 'amplitude rouge plus grande'
              : 'larger red pulse';

      curve.setAttribute('aria-label', (fr ? 'Courbe du modèle. ' : 'Model curve. ') + optical);
      canvas.setAttribute(
        'aria-label',
        (fr ? 'Rouge continu et infrarouge en tirets, ' : 'Solid red and dashed infrared, ') +
          comparison +
          '. ' +
          optical
      );

      const fo = ((100 - M) * S) / 100;
      const fh = ((100 - M) * (100 - S)) / 100;
      const pretty = (value: number) =>
        pct(value, Number.isInteger(value) ? 0 : Math.round(value * 100) % 10 === 0 ? 1 : 2);

      val('fo', pretty(fo));
      val('fh', pretty(fh));
      val('fm', pct(M));
      this.querySelectorAll<HTMLElement>('.bar i').forEach((bar, i) => {
        bar.style.width = [fo, fh, M][i] + '%';
      });
      val('precise', (fr ? 'SpO₂ simulée ' : 'Model SpO₂ ') + pct(v.spo2, 1));
      val('diffS', signed(v.vsFunctional));
      val('diffF', signed(v.vsFractional));
      toggle.setAttribute('aria-expanded', String(!lab.hidden));
      toggle.querySelector('.plus')!.textContent = lab.hidden ? '+' : '−';

      const insight =
        S === 85 && M === 50
          ? fr
            ? 'La FO₂Hb a diminué de moitié, de 85 à 42,5\u00A0%. Le capteur affiche toujours 85\u00A0%.'
            : 'FO₂Hb has halved, from 85% to 42.5%. The probe still reads 85%.'
          : S === 85
            ? fr
              ? 'À 85\u00A0% de saturation fonctionnelle, déplacez le curseur de MetHb. La FO₂Hb change, le rapport R reste égal à 1.'
              : 'With functional saturation at 85%, move MetHb. FO₂Hb changes while R stays at 1.'
            : M === 38 && S === 100
              ? fr
                ? 'Les 62\u00A0% d’hémoglobine encore capables de fixer l’oxygène sont saturés. La SpO₂ affichée se situe entre les deux mesures.'
                : 'All 62% of the hemoglobin that can bind oxygen is saturated. The display sits between the two measures.'
              : M === 50 && S === 60
                ? fr
                  ? 'Le capteur affiche 81\u00A0%. Seuls 30\u00A0% de l’hémoglobine totale transportent de l’oxygène.'
                  : 'The probe reads 81%. Just 30% of all hemoglobin carries oxygen.'
                : M === 0
                  ? fr
                    ? 'Sans MetHb, les deux définitions de la saturation coïncident.'
                    : 'With no MetHb, both definitions of saturation agree.'
                  : fr
                    ? 'Sur la totalité de l’hémoglobine, ' +
                      pretty(fo) +
                      ' transporte de l’oxygène. Le capteur ' +
                      (S > 85 ? 'sous-estime' : 'surestime') +
                      ' la saturation fonctionnelle.'
                    : pretty(fo) +
                      ' of all hemoglobin carries oxygen. The probe ' +
                      (S > 85 ? 'underestimates' : 'overestimates') +
                      ' functional saturation.';

      val('explain', insight);
      val(
        'experiment',
        S !== 85 || lab.hidden
          ? fr
            ? 'Expérience à 85\u00A0%'
            : 'Try the 85% experiment'
          : M === 50
            ? fr
              ? 'Revenir à 0\u00A0% de MetHb'
              : 'Return to 0% MetHb'
            : fr
              ? 'Passer à 50\u00A0% de MetHb'
              : 'Set MetHb to 50%'
      );

      this.querySelectorAll<HTMLButtonElement>('[data-case]').forEach((btn, i) => {
        btn.setAttribute('aria-pressed', String(M === cases[i][0] && S === cases[i][1]));
      });

      el('caution').hidden = S >= 70;
      if (localized && route) {
        localized.setAttribute('href', route + '#m=' + M + '&s=' + S + '&lab=' + Number(!lab.hidden));
      }

      if (announce) {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          val(
            'status',
            'MetHb ' +
              pct(M) +
              ', sO₂ ' +
              pct(S) +
              '. ' +
              optical +
              (lab.hidden ? '' : '. FO₂Hb ' + pretty(fo) + '. ' + insight) +
              (S < 70 ? ' ' + el('caution').textContent : '')
          );
        }, 260);
      }

      draw();
    };

    const set = (M: number, S: number) => {
      m.value = String(M);
      s.value = String(S);
      update();
    };

    for (const field of [m, s]) field.addEventListener('input', () => update(), options);

    this.querySelectorAll<HTMLButtonElement>('[data-case]').forEach((btn, i) => {
      btn.addEventListener('click', () => set(cases[i][0], cases[i][1]), options);
    });

    toggle.addEventListener(
      'click',
      () => {
        lab.hidden = !lab.hidden;
        update();
      },
      options
    );

    experiment.addEventListener(
      'click',
      () => {
        const reset = lab.hidden || s.value !== '85' || m.value === '50';
        lab.hidden = false;
        set(reset ? 0 : 50, 85);
        if (
          this.getBoundingClientRect().top < 0 ||
          experiment.getBoundingClientRect().bottom > window.innerHeight
        ) {
          this.scrollIntoView({ block: 'start' });
        }
      },
      options
    );

    el('motion').addEventListener(
      'click',
      () => {
        paused = !paused;
        syncMotion();
      },
      options
    );

    reduce.addEventListener(
      'change',
      () => {
        paused = reduce.matches;
        phase = 0;
        syncMotion();
      },
      options
    );

    document.addEventListener('visibilitychange', syncMotion, options);
    window.addEventListener('resize', resize, options);

    // Open the References disclosure automatically when clicking an inline citation superscript.
    document.querySelectorAll<HTMLAnchorElement>('.body-text sup a[href^="#ref"]').forEach((link) => {
      link.addEventListener(
        'click',
        () => {
          const sources = document.getElementById('sources') as HTMLDetailsElement | null;
          if (sources) sources.open = true;
        },
        options
      );
    });

    const box = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });

    this.stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(request);
      observer.disconnect();
      box.disconnect();
      controller.abort();
    };

    const compact = matchMedia('(max-width:730px)');
    const chart = this.querySelector<HTMLElement>('.cal')!;
    const organize = () => {
      chart.classList.toggle('mobile-cal', compact.matches);
      if (compact.matches) machine.append(chart);
      else this.querySelector('.reveal')!.before(chart);
    };

    compact.addEventListener('change', organize, options);
    organize();
    update(false);
    machine.hidden = false;
    this.querySelector<HTMLElement>('.fallback')!.hidden = true;
    resize();
    box.observe(canvas);
    observer.observe(canvas);
    syncMotion();
  }
}

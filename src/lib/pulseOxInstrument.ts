import { cases, model, plotX, plotY, bpm, PPG_LUT_SIZE, ppgLut, gains } from './pulseOxModel';
import { evaluateDisplayState, fmt } from './falseSignalsFormat';

export class PulseInstrument extends HTMLElement {
  private stop?: () => void;

  disconnectedCallback() {
    this.stop?.();
    this.stop = undefined;
  }

  connectedCallback() {
    if (this.stop) return;
    const lang = this.dataset.lang === 'fr' ? 'fr' : 'en';
    const fr = lang === 'fr';
    const { pct } = fmt(lang);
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
    let intersecting = false;
    let frameId = 0;
    let previous = 0;
    let sizeDirty = true;
    let fieldsDirty = false;
    let repaint = true;
    let pixelRatio = 0;
    let phase = 0;
    let timer = 0;
    let width = 0;
    let height = 0;
    let ratioGains = gains(model(+m.value, +s.value));

    function queueFrame() {
      if (!frameId && document.visibilityState === 'visible') {
        frameId = requestAnimationFrame(frame);
      }
    }

    function resizeIfNeeded(): boolean {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      if (box.width <= 0 || box.height <= 0) return false;
      if (width === box.width && height === box.height && pixelRatio === ratio) return false;
      width = box.width;
      height = box.height;
      pixelRatio = ratio;
      const nextWidth = Math.round(width * ratio);
      const nextHeight = Math.round(height * ratio);
      if (canvas.width !== nextWidth) canvas.width = nextWidth;
      if (canvas.height !== nextHeight) canvas.height = nextHeight;
      pen!.setTransform(ratio, 0, 0, ratio, 0, 0);
      return true;
    }

    function drawWaveform() {
      if (!pen || !width || !height) return;
      pen.clearRect(0, 0, width, height);
      const beats = reduce.matches || width < 410 ? 3 : 4;
      const steps = Math.ceil(width * 1.25);
      const same = Math.abs(ratioGains[0] - ratioGains[1]) < 0.025;
      for (const ch of [0, 1]) {
        pen.beginPath();
        pen.setLineDash(ch ? [6, 4] : []);
        pen.strokeStyle = ch ? '#7fa6c9' : '#d65a5a';
        pen.lineWidth = same && !ch ? 3.4 : 2.2;
        pen.lineJoin = 'round';
        for (let i = 0; i <= steps; i++) {
          const time = (i / steps) * beats + phase;
          const sample = ppgLut[((time - Math.floor(time)) * PPG_LUT_SIZE + 0.5) | 0];
          const y = height - 9 - sample * (height - 19) * ratioGains[ch];
          if (!i) pen.moveTo(0, y);
          else pen.lineTo((i / steps) * width, y);
        }
        pen.stroke();
      }
    }

    const updateFields = (announce = true) => {
      const M = m.valueAsNumber;
      const S = s.valueAsNumber;
      const state = evaluateDisplayState(lang, M, S, model(M, S));
      const v = state.output;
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
      val('read', state.read);
      el('read').classList.toggle('three', state.isHundred);
      el('read').parentElement?.classList.toggle('highlight', state.highlight);
      val('ratio', state.ratioCompact);
      point.setAttribute('cx', String(plotX(v.R)));
      point.setAttribute('cy', String(plotY(v.spo2)));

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

      curve.setAttribute(
        'aria-label',
        (fr ? 'SpO₂ simulée selon R. ' : 'Model SpO₂ vs R. ') + state.optical
      );
      canvas.setAttribute(
        'aria-label',
        (fr ? 'Rouge continu et infrarouge en tirets, ' : 'Solid red and dashed infrared, ') +
          comparison +
          '. ' +
          state.optical
      );

      val('fo', state.foText);
      val('fh', state.fhText);
      val('fm', state.fmText);
      this.querySelectorAll<HTMLElement>('.bar i').forEach((bar, i) => {
        bar.style.width = [state.fo, state.fh, M][i] + '%';
      });
      val('precise', (fr ? 'SpO₂ simulée ' : 'Model SpO₂ ') + state.spo2OneDecimal);
      val('diffS', state.diffS);
      val('diffF', state.diffF);
      toggle.setAttribute('aria-expanded', String(!lab.hidden));
      toggle.querySelector('.plus')!.textContent = lab.hidden ? '+' : '−';

      val('explain', state.insight);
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

      el('caution').hidden = !state.caution;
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
              state.optical +
              (lab.hidden ? '' : '. FO₂Hb ' + state.foText + '. ' + state.insight) +
              (state.caution ? ' ' + el('caution').textContent : '')
          );
        }, 260);
      }
    };

    function frame(now: number) {
      frameId = 0;
      if (document.visibilityState !== 'visible') return;
      const resized = sizeDirty && resizeIfNeeded();
      sizeDirty = false;
      const changed = fieldsDirty;
      fieldsDirty = false;
      if (changed) updateFields();
      const running = !paused && intersecting;
      if (running && previous) {
        phase = (phase + (Math.min(100, now - previous) * bpm) / 60000) % 1;
      }
      previous = running ? now : 0;
      if (running || changed || resized || repaint) drawWaveform();
      repaint = false;
      if (running) queueFrame();
    }

    function onInput() {
      fieldsDirty = true;
      queueFrame();
    }

    function onResize() {
      sizeDirty = true;
      queueFrame();
    }

    function syncMotion() {
      cancelAnimationFrame(frameId);
      frameId = 0;
      previous = 0;
      el('motionText').textContent = paused ? (fr ? 'Animer' : 'Play') : 'Pause';
      el('motion').classList.toggle('stopped', paused);
      repaint = true;
      queueFrame();
    }

    const commitImmediate = (announce = true) => {
      fieldsDirty = false;
      updateFields(announce);
      repaint = true;
      queueFrame();
    };

    const set = (M: number, S: number) => {
      m.value = String(M);
      s.value = String(S);
      commitImmediate();
    };

    for (const field of [m, s]) field.addEventListener('input', onInput, options);

    if (localized && route) {
      const flushBeforeSwitch = () => {
        if (fieldsDirty) {
          fieldsDirty = false;
          updateFields(false);
        }
      };
      localized.addEventListener('pointerdown', flushBeforeSwitch, options);
      localized.addEventListener('click', flushBeforeSwitch, options);
    }

    this.querySelectorAll<HTMLButtonElement>('[data-case]').forEach((btn, i) => {
      btn.addEventListener('click', () => set(cases[i][0], cases[i][1]), options);
    });

    toggle.addEventListener(
      'click',
      () => {
        lab.hidden = !lab.hidden;
        commitImmediate();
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
          this.scrollIntoView({ block: 'start', behavior: 'instant' });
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
    window.addEventListener('resize', onResize, options);

    // Open the References disclosure automatically when clicking any inline citation superscript.
    document.querySelectorAll<HTMLAnchorElement>('article sup a[href^="#ref"]').forEach((link) => {
      link.addEventListener(
        'click',
        () => {
          const sources = document.getElementById('sources') as HTMLDetailsElement | null;
          if (sources) sources.open = true;
        },
        options
      );
    });

    const box = new ResizeObserver(onResize);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      syncMotion();
    });

    this.stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frameId);
      frameId = 0;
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
      onResize();
    };

    compact.addEventListener('change', organize, options);
    organize();
    machine.hidden = false;
    this.querySelector<HTMLElement>('.fallback')!.hidden = true;
    commitImmediate(false);
    box.observe(canvas);
    observer.observe(canvas);
    syncMotion();
  }
}

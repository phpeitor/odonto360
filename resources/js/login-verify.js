/*
 * Login en dos pasos (mismo patrón que Ubuntux): 01 Verificar → 02 Ingresar.
 *
 * Paso 1: «Mantén presionado para cepillar». Mientras se mantiene presionado (mouse, dedo, Espacio o Enter) el cepillo
 * limpia el diente (~1,5 s): se va la placa, sube el anillo de avance y se encienden las etapas Pasta → Cepillado →
 * Brillo. Si se suelta antes, la placa vuelve. Es una pausa de interfaz, no una barrera de seguridad: la protección
 * real es la autenticación de Filament. Se pide una vez por carga de página.
 *
 * El paso activo se marca con la clase `o360-paso-2` en <html>, fuera del componente Livewire, para que un re-render
 * (por ejemplo, credenciales incorrectas) no devuelva al paso 1.
 */
const NS = 'http://www.w3.org/2000/svg';
const THEME_KEY = 'theme';
const FILL_MS = 1500;
const DRAIN_MS = 420;
const BUBBLE_EVERY_MS = 70;
const BUBBLE_LIFE_MS = 900;

const root = document.querySelector('[data-login-pasos]');
const scene = root?.querySelector('[data-login-escena]');
const holdButton = root?.querySelector('[data-login-hold]');

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const one = (selector) => root.querySelector(selector);
const all = (selector) => [...root.querySelectorAll(selector)];

function svg(tag, attributes = {}, parent = scene) {
    const node = document.createElementNS(NS, tag);

    for (const [name, value] of Object.entries(attributes)) {
        node.setAttribute(name, value);
    }

    parent.appendChild(node);

    return node;
}

/** Avisa a la mascota (login-rive.js) para que siga el cepillado con la mirada. */
const tellMascot = (active, progress = 0) =>
    window.dispatchEvent(new CustomEvent('login-verifying', { detail: { active, progress } }));

function setUpThemeToggle() {
    one('[data-login-tema]')?.addEventListener('click', () => {
        const dark = document.documentElement.classList.toggle('dark');

        try {
            localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
        } catch {
            // Sin almacenamiento local el tema dura solo esta visita.
        }
    });
}

function goToStep(step) {
    document.documentElement.classList.toggle('o360-paso-2', step === 2);

    all('.o360-pasos li').forEach((item) => {
        const number = Number(item.dataset.paso);

        item.classList.toggle('on', number === step);
        item.classList.toggle('hecho', number < step);
        item.toggleAttribute('aria-current', number === step);

        if (number === step) {
            item.setAttribute('aria-current', 'step');
        }
    });

    one('[data-login-num]').textContent = `0${step}`;
    one('[data-login-etapa]').textContent = step === 1 ? 'Verificación' : 'Ingreso';

    if (step === 2) {
        window.setTimeout(() => {
            const email = one('[wire\\:model="data.email"]');
            const password = one('[wire\\:model="data.password"]');

            (email?.value ? password : email)?.focus();
        }, 80);
    }
}

function setUpCapsLockHint() {
    const hint = one('[data-login-mayus]');
    const isPassword = (target) => target.matches?.('[wire\\:model="data.password"]');

    const update = (event) => {
        if (hint && isPassword(event.target) && event.getModifierState) {
            hint.hidden = !event.getModifierState('CapsLock');
        }
    };

    root.addEventListener('keydown', update);
    root.addEventListener('keyup', update);
    root.addEventListener('focusout', (event) => {
        if (hint && isPassword(event.target)) {
            hint.hidden = true;
        }
    });
}

function setUpBrushing() {
    const CX = 170;
    const CY = 95;
    const RING = 82;
    const RING_LENGTH = 2 * Math.PI * RING;
    const TOOTH =
        'M170 42 C151 28 118 31 116 63 C114 88 124 104 128 127 C131 146 136 160 144 160 C153 160 153 133 170 133 ' +
        'C187 133 187 160 196 160 C204 160 209 146 212 127 C216 104 226 88 224 63 C222 31 189 28 170 42 Z';

    // Anillo de avance
    svg('circle', { class: 'o360-aro', cx: CX, cy: CY, r: RING });
    const ring = svg('circle', {
        class: 'o360-aro-avance',
        cx: CX,
        cy: CY,
        r: RING,
        transform: `rotate(-90 ${CX} ${CY})`,
        'stroke-dasharray': RING_LENGTH.toFixed(1),
        'stroke-dashoffset': RING_LENGTH.toFixed(1),
    });

    // Diente, con la placa recortada a su silueta
    const defs = svg('defs');
    const clip = svg('clipPath', { id: 'o360-clip-diente' }, defs);
    svg('path', { d: TOOTH }, clip);

    const tooth = svg('g', { class: 'o360-diente' });
    svg('path', { class: 'o360-esmalte', d: TOOTH }, tooth);

    const plaque = svg('g', { 'clip-path': 'url(#o360-clip-diente)' }, tooth);
    const stains = [
        [140, 62, 17, 11],
        [196, 58, 15, 10],
        [168, 86, 22, 12],
        [134, 104, 12, 15],
        [203, 100, 13, 16],
        [150, 140, 10, 14],
        [192, 142, 10, 13],
    ].map(([cx, cy, rx, ry], index) =>
        svg('ellipse', { class: `o360-placa o360-placa-${index % 2}`, cx, cy, rx, ry }, plaque),
    );
    const shine = svg('path', { class: 'o360-reflejo', d: 'M131 70 C131 52 143 44 154 43' }, tooth);

    // Bichitos alrededor del diente: se van al avanzar
    const germs = [
        [98, 58, 7],
        [246, 76, 6],
        [104, 132, 5.5],
    ].map(([cx, cy, r]) => {
        const germ = svg('g', { class: 'o360-bicho', transform: `translate(${cx} ${cy})` });

        svg('circle', { r }, germ);
        svg('circle', { class: 'o360-bicho-ojo', cx: -r * 0.32, cy: -r * 0.12, r: r * 0.2 }, germ);
        svg('circle', { class: 'o360-bicho-ojo', cx: r * 0.32, cy: -r * 0.12, r: r * 0.2 }, germ);

        return germ;
    });

    // Porcentaje (izquierda; el cepillo descansa a la derecha)
    const percentage = svg('text', { class: 'o360-pct', x: 42, y: 92, 'text-anchor': 'middle' });
    const caption = svg('text', { class: 'o360-pct-lbl', x: 42, y: 106, 'text-anchor': 'middle' });

    // Espuma y cepillo
    const bubbleLayer = svg('g');
    const brush = svg('g', { class: 'o360-cepillo' });
    svg('rect', { class: 'o360-cepillo-mango', x: -8, y: -5, width: 96, height: 10, rx: 5 }, brush);
    svg('rect', { class: 'o360-cepillo-cabeza', x: -30, y: -6, width: 34, height: 12, rx: 5 }, brush);
    for (let index = 0; index < 6; index++) {
        svg('rect', { class: 'o360-cerda', x: -27 + index * 5, y: 5, width: 3.4, height: 9, rx: 1.4 }, brush);
    }

    // Destellos y visto bueno al terminar
    [
        [112, 44, 1],
        [232, 40, 0.8],
        [238, 132, 0.65],
    ].forEach(([x, y, scale], index) => {
        const sparkle = svg('g', { transform: `translate(${x} ${y}) scale(${scale})` });

        svg('path', { class: `o360-destello o360-destello-${index}`, d: 'M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z' }, sparkle);
    });
    svg('circle', { class: 'o360-check-bg', cx: 206, cy: 136, r: 15 });
    svg('path', { class: 'o360-check', d: 'M199 136 l5 5 l9.5 -10' });

    const step1 = one('[data-login-paso1]');
    const subtitle = one('[data-login-sub]');
    const live = one('[data-login-vivo]');
    const labels = all('[data-login-lbl]');
    const stages = all('.o360-etapas li');
    const setLabel = (text) => labels.forEach((label) => (label.textContent = text));

    const PARKED = { x: 294, y: 46, angle: 100 };
    const brushAt = { ...PARKED };
    const bubbles = [];
    let progress = 0;
    let pressed = false;
    let done = false;
    let lastFrame = 0;
    let frameId = 0;
    let sinceBubble = 0;

    function paint(now) {
        ring.setAttribute('stroke-dashoffset', (RING_LENGTH * (1 - progress)).toFixed(1));
        percentage.textContent = `${Math.round(progress * 100)} %`;
        caption.textContent = done ? 'reluciente' : progress > 0 ? 'limpiando' : 'con placa';
        holdButton.style.setProperty('--p', progress.toFixed(3));

        stains.forEach((stain, index) => {
            const from = index / (stains.length + 1);

            stain.style.opacity = Math.max(0, 1 - Math.max(0, progress - from) * 3.2).toFixed(2);
        });
        germs.forEach((germ, index) => germ.classList.toggle('ido', progress > (index + 1) / 4));
        shine.style.opacity = (0.25 + progress * 0.75).toFixed(2);
        // Pasta al empezar, Cepillado al 33 %, Brillo al 67 %
        stages.forEach((stage, index) => stage.classList.toggle('on', index === 0 ? progress > 0.02 : progress >= index / 3));

        // El cepillo va y viene sobre el diente mientras se presiona; al soltar vuelve a su sitio.
        const still = reduceMotion();
        const target =
            pressed && !done
                ? { x: CX + 34 + (still ? 0 : Math.sin(now / 85) * 24), y: 58 + progress * 62, angle: 0 }
                : PARKED;
        const ease = still ? 1 : 0.22;

        brushAt.x += (target.x - brushAt.x) * ease;
        brushAt.y += (target.y - brushAt.y) * ease;
        brushAt.angle += (target.angle - brushAt.angle) * ease;
        brush.setAttribute('transform', `translate(${brushAt.x.toFixed(1)} ${brushAt.y.toFixed(1)}) rotate(${brushAt.angle.toFixed(1)})`);
        brush.style.opacity = done ? 0 : 1;
    }

    function moveBubbles(elapsed) {
        if (reduceMotion()) {
            bubbleLayer.textContent = '';
            bubbles.length = 0;

            return;
        }

        if (pressed && !done) {
            sinceBubble += elapsed;

            while (sinceBubble >= BUBBLE_EVERY_MS) {
                sinceBubble -= BUBBLE_EVERY_MS;
                bubbles.push({
                    age: 0,
                    x: brushAt.x - 14 + (Math.random() - 0.5) * 34,
                    y: brushAt.y + 10 + (Math.random() - 0.5) * 8,
                    drift: (Math.random() - 0.5) * 14,
                    node: svg('circle', { class: 'o360-burbuja', r: (2 + Math.random() * 3.2).toFixed(1) }, bubbleLayer),
                });
            }
        }

        for (let index = bubbles.length - 1; index >= 0; index--) {
            const bubble = bubbles[index];

            bubble.age += elapsed / BUBBLE_LIFE_MS;

            if (bubble.age >= 1) {
                bubble.node.remove();
                bubbles.splice(index, 1);
                continue;
            }

            bubble.node.setAttribute('cx', (bubble.x + bubble.drift * bubble.age).toFixed(1));
            bubble.node.setAttribute('cy', (bubble.y - 22 * bubble.age).toFixed(1));
            bubble.node.style.opacity = Math.min(1, bubble.age * 8, (1 - bubble.age) * 1.6).toFixed(2);
        }
    }

    const brushIsParked = () => Math.abs(brushAt.x - PARKED.x) < 0.5 && Math.abs(brushAt.y - PARKED.y) < 0.5;

    function frame(now) {
        const elapsed = lastFrame ? Math.min(64, now - lastFrame) : 16;

        lastFrame = now;

        if (!done) {
            progress = pressed ? Math.min(1, progress + elapsed / FILL_MS) : Math.max(0, progress - elapsed / DRAIN_MS);

            if (pressed) {
                tellMascot(true, progress);
            }

            if (progress >= 1) {
                complete();
            }
        }

        moveBubbles(elapsed);
        paint(now);

        if (pressed || progress > 0 && !done || bubbles.length || !done && !brushIsParked()) {
            frameId = requestAnimationFrame(frame);
        } else {
            frameId = 0;
            lastFrame = 0;
        }
    }

    function start() {
        if (!frameId) {
            lastFrame = 0;
            frameId = requestAnimationFrame(frame);
        }
    }

    function press() {
        if (done || pressed) {
            return;
        }

        pressed = true;
        sinceBubble = BUBBLE_EVERY_MS;
        step1.classList.remove('o360-fallo');
        holdButton.classList.add('apretado');
        setLabel('Cepillando… no sueltes');
        subtitle.textContent = 'Quitando la placa…';
        start();
    }

    function release() {
        if (!pressed) {
            return;
        }

        pressed = false;
        holdButton.classList.remove('apretado');

        if (done) {
            return;
        }

        tellMascot(false);
        setLabel('Mantén presionado para cepillar');

        if (progress > 0.04) {
            subtitle.textContent = 'Cepillado interrumpido, intenta de nuevo.';
            live.textContent = `Cepillado interrumpido al ${Math.round(progress * 100)} por ciento. Mantén presionado hasta llegar al cien.`;
            step1.classList.remove('o360-fallo');
            void step1.offsetWidth;
            step1.classList.add('o360-fallo');
        } else {
            subtitle.textContent = 'Cepilla el diente para continuar.';
        }

        start();
    }

    function complete() {
        done = true;
        pressed = false;
        progress = 1;
        holdButton.classList.remove('apretado');
        holdButton.disabled = true;
        step1.classList.remove('o360-fallo');
        step1.classList.add('o360-listo');
        setLabel('Diente reluciente');
        subtitle.textContent = '✔ Verificación completa';
        live.textContent = 'Verificación completa. Ya puedes ingresar tu correo y tu contraseña.';
        tellMascot(false);
        window.setTimeout(() => goToStep(2), reduceMotion() ? 350 : 1100);
    }

    holdButton.addEventListener('pointerdown', (event) => {
        if (event.button !== undefined && event.button !== 0) {
            return;
        }

        event.preventDefault();

        try {
            holdButton.setPointerCapture(event.pointerId);
        } catch {
            // Sin captura del puntero basta con los eventos del propio botón.
        }

        holdButton.focus({ preventScroll: true });
        press();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((type) => holdButton.addEventListener(type, release));
    holdButton.addEventListener('keydown', (event) => {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();

            if (!event.repeat) {
                press();
            }
        }
    });
    holdButton.addEventListener('keyup', (event) => {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            release();
        }
    });
    holdButton.addEventListener('contextmenu', (event) => event.preventDefault());
    document.addEventListener('visibilitychange', () => document.hidden && release());

    paint(0);
}

if (root && scene && holdButton) {
    setUpThemeToggle();
    setUpCapsLockHint();
    setUpBrushing();
    window.loginOdonto = { goToStep };
}

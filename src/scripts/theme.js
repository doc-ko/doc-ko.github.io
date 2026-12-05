// The inline script in BaseLayout sets data-theme from localStorage before
// first paint. This wires the header toggle, which cycles light, dark, system.
// "System" means no stored choice and no data-theme: the page follows the
// operating system, and the icon follows it too.
const root = document.documentElement;
const toggle = document.querySelector('.theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const modes = ['light', 'dark', 'system'];
const names = { light: 'Light', dark: 'Dark', system: 'System' };

const readMode = () => {
    try {
        const stored = localStorage.getItem('theme');
        return stored === 'light' || stored === 'dark' ? stored : 'system';
    } catch {
        return 'system';
    }
};
const nextOf = (mode) => modes[(modes.indexOf(mode) + 1) % modes.length];
// The theme a mode puts on screen right now.
const schemeOf = (mode) => (mode === 'system' ? (systemDark.matches ? 'dark' : 'light') : mode);
// The icon look for a mode (see ThemeToggle.astro).
const lookOf = (mode) => (mode === 'system' ? (systemDark.matches ? 'sysD' : 'sysL') : mode);

if (toggle) {
    let mode = readMode();
    // While the pointer or keyboard focus is on the toggle, the icon previews
    // the mode a click would switch to.
    let previewing = false;

    const render = () => {
        const next = nextOf(mode);
        const shown = lookOf(previewing ? next : mode);
        // data-prev lets the rays radiate in or out only when they come or go.
        if (shown !== toggle.dataset.shown) {
            if (toggle.dataset.shown) toggle.dataset.prev = toggle.dataset.shown;
            toggle.dataset.shown = shown;
        }
        // The hatching behind the icon is the paper of the theme a click gives.
        toggle.dataset.nextScheme = schemeOf(next);
        const now = mode === 'system' ? `System (${schemeOf(mode)})` : names[mode];
        toggle.setAttribute('aria-label', `Theme: ${now}. Switch to ${names[next]}.`);
    };

    const apply = () => {
        if (mode === 'system') delete root.dataset.theme;
        else root.dataset.theme = mode;
        try {
            if (mode === 'system') localStorage.removeItem('theme');
            else localStorage.setItem('theme', mode);
        } catch {}
    };

    render();
    // The first look is set without animating into it.
    requestAnimationFrame(() => requestAnimationFrame(() => toggle.classList.remove('is-setting')));

    systemDark.addEventListener('change', render);
    toggle.addEventListener('click', () => {
        mode = nextOf(mode);
        apply();
        render();
    });
    toggle.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        previewing = true;
        render();
    });
    toggle.addEventListener('pointerleave', () => {
        previewing = false;
        render();
    });
    toggle.addEventListener('focus', () => {
        previewing = toggle.matches(':focus-visible');
        render();
    });
    toggle.addEventListener('blur', () => {
        previewing = false;
        render();
    });
}

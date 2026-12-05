// The header toggle cycles light, dark, system. System means no stored choice
// and no data-theme on <html>, so the page follows the operating system.
import { test, expect } from '@playwright/test';

const toggle = (page) => page.locator('.theme-toggle');
const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme ?? null);
const stored = (page) => page.evaluate(() => localStorage.getItem('theme'));
// While the pointer is over the toggle its icon previews the next mode, so move it away before reading data-shown.
const pointerAway = (page) => page.mouse.move(0, 0);

test('the toggle cycles light, dark, system and system clears the choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');

    await expect(toggle(page)).toHaveAttribute('data-shown', 'sysD');
    await expect(toggle(page)).toHaveAttribute('aria-label', 'Theme: System (dark). Switch to Light.');
    expect(await theme(page)).toBeNull();

    // Hovering previews what a click gives: light.
    await toggle(page).hover();
    await expect(toggle(page)).toHaveAttribute('data-shown', 'light');
    await pointerAway(page);
    await expect(toggle(page)).toHaveAttribute('data-shown', 'sysD');

    await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute('aria-label', 'Theme: Light. Switch to Dark.');
    expect(await theme(page)).toBe('light');
    expect(await stored(page)).toBe('light');

    await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute('aria-label', 'Theme: Dark. Switch to System.');
    expect(await theme(page)).toBe('dark');
    expect(await stored(page)).toBe('dark');

    await toggle(page).click();
    await expect(toggle(page)).toHaveAttribute('aria-label', 'Theme: System (dark). Switch to Light.');
    expect(await theme(page)).toBeNull();
    expect(await stored(page)).toBeNull();
});

test('a chosen theme survives a reload and system follows the operating system', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(toggle(page)).toHaveAttribute('data-shown', 'sysL');

    // Light, then dark: stored, so a reload keeps it whatever the system says.
    await toggle(page).click();
    await toggle(page).click();
    await page.reload();
    await pointerAway(page);
    expect(await theme(page)).toBe('dark');
    await expect(toggle(page)).toHaveAttribute('data-shown', 'dark');

    // Back to system: the icon follows the system setting as it changes.
    await toggle(page).click();
    await pointerAway(page);
    await expect(toggle(page)).toHaveAttribute('data-shown', 'sysL');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(toggle(page)).toHaveAttribute('data-shown', 'sysD');
});

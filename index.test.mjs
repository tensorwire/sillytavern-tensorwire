import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const ALLOWED_TOP_KEYS = new Set([
    'label',
    'defaults',
    'models',
    'auth',
    'controls',
    'documentationUrl',
    'supportUrl',
    'note',
]);

async function loadModuleWithContext(context) {
    globalThis.SillyTavern = { getContext: () => context };
    const mod = await import(`./index.js?t=${Date.now()}-${Math.random()}`);
    return mod;
}

test('LICENSE is standard GNU AGPL-3.0 and manifest.json defines required SillyTavern hooks', () => {
    const license = fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8');
    assert.match(license, /GNU AFFERO GENERAL PUBLIC LICENSE/);
    assert.match(license, /Version 3, 19 November 2007/);

    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
    assert.equal(manifest.display_name, 'Tensorwire');
    assert.equal(manifest.js, 'index.js');
    assert.equal(manifest.hooks.activate, 'onActivate');
    assert.equal(manifest.hooks.enable, 'onActivate');
    assert.equal(manifest.hooks.disable, 'onDisable');
    assert.equal(manifest.hooks.delete, 'onDisable');
    assert.equal(manifest.hooks.clean, 'onDisable');
});

test('onActivate registers Tensorwire provider cleanly and is idempotent', async () => {
    const calls = [];
    let unregisters = 0;

    const mod = await loadModuleWithContext({
        customProviders: {
            apiVersion: 1,
            register(id, def) {
                calls.push({ id, def });
                return {
                    id,
                    unregister() {
                        unregisters += 1;
                    },
                };
            },
        },
    });

    mod.onActivate();
    mod.onActivate(); // duplicate enable/activate must be no-op

    assert.equal(calls.length, 1);
    const { id, def } = calls[0];
    assert.equal(id, 'tensorwire');
    assert.equal(def.label, 'Tensorwire');
    assert.equal(def.defaults.custom_url, 'https://api.tensorwire.ai/v1');
    assert.equal(def.defaults.custom_model, 'auto');
    assert.equal(def.defaults.custom_exclude_body, undefined);
    assert.deepEqual(def.auth, { mode: 'bearer', required: true });
    assert.equal(def.models.mode, 'discover');
    assert.ok(def.models.suggestions.some((s) => s.id === 'auto'));
    assert.ok(def.models.suggestions.some((s) => s.id === 'auto:flagship'));
    assert.equal(def.documentationUrl, 'https://tensorwire.ai/docs#sdks');
    assert.equal(def.supportUrl, 'https://tensorwire.ai/contact');

    for (const key of Object.keys(def)) {
        assert.ok(ALLOWED_TOP_KEYS.has(key), `unexpected SillyTavern key: ${key}`);
    }

    mod.onDisable();
    mod.onDisable();
    assert.equal(unregisters, 1);

    // Re-activating after disable registers cleanly again
    mod.onActivate();
    assert.equal(calls.length, 2);
});

test('onActivate warns and does not throw when SillyTavern API v1 is missing or unsupported', async () => {
    const warnings = [];
    const origWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(' '));

    try {
        const mod = await loadModuleWithContext({
            customProviders: {
                apiVersion: 2,
                register() {
                    throw new Error('should not be called');
                },
            },
        });
        mod.onActivate();
        mod.onDisable();
        assert.equal(warnings.length, 1);
        assert.match(warnings[0], /API version 1/);
    } finally {
        console.warn = origWarn;
    }
});

test('onActivate catches register() errors cleanly so a subsequent activation can retry', async () => {
    const errors = [];
    const origError = console.error;
    console.error = (...args) => errors.push(args.join(' '));

    let attempts = 0;
    try {
        const mod = await loadModuleWithContext({
            customProviders: {
                apiVersion: 1,
                register(id) {
                    attempts += 1;
                    if (attempts === 1) {
                        throw new Error('invalid provider field');
                    }
                    return { id, unregister() {} };
                },
            },
        });

        mod.onActivate();
        assert.equal(attempts, 1);
        assert.equal(errors.length, 1);
        assert.match(errors[0], /Could not register the provider/);

        mod.onActivate();
        assert.equal(attempts, 2);
    } finally {
        console.error = origError;
    }
});

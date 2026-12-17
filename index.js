/**
 * Tensorwire custom provider extension for SillyTavern (Custom Provider API v1).
 *
 * Registers Tensorwire in SillyTavern's Chat Completion Custom Providers list
 * pointing at https://api.tensorwire.ai/v1 with bearer authentication and
 * live /v1/models discovery.
 */

/* global SillyTavern */

export const PROVIDER_ID = 'tensorwire';
export const PROVIDER_LABEL = 'Tensorwire';

export const CONNECTION = {
    custom_url: 'https://api.tensorwire.ai/v1',
    custom_model: 'auto',
};

export const MODELS = {
    mode: 'discover',
    suggestions: [
        { id: 'auto', label: 'Auto (Standard)' },
        { id: 'auto:standard', label: 'Auto: Standard' },
        { id: 'auto:capable', label: 'Auto: Capable' },
        { id: 'auto:highly-capable', label: 'Auto: Highly capable' },
        { id: 'auto:flagship', label: 'Auto: Flagship' },
        { id: 'auto:agentic', label: 'Auto: Agentic' },
    ],
};

export const AUTH = {
    mode: 'bearer',
    required: true,
};

export const LINKS = {
    documentationUrl: 'https://tensorwire.ai/docs#sdks',
    supportUrl: 'https://tensorwire.ai/contact',
    note: 'Create an API key at tensorwire.ai/dashboard#apikeys.',
};

const LOG_PREFIX = `[Provider: ${PROVIDER_LABEL}]`;
let registration = null;

/** Runs on SillyTavern "activate" and "enable" hooks. Idempotent. */
export function onActivate() {
    if (registration) {
        return;
    }

    const ctx = typeof SillyTavern !== 'undefined' ? SillyTavern.getContext?.() : null;
    const customProviders = ctx?.customProviders;
    if (!customProviders || customProviders.apiVersion !== 1) {
        console.warn(`${LOG_PREFIX} This SillyTavern version does not support Custom providers (API version 1). Nothing was added.`);
        return;
    }

    try {
        registration = customProviders.register(PROVIDER_ID, {
            label: PROVIDER_LABEL,
            defaults: CONNECTION,
            models: MODELS,
            auth: AUTH,
            ...LINKS,
        });
    } catch (error) {
        console.error(`${LOG_PREFIX} Could not register the provider:`, error);
        registration = null;
    }
}

/** Runs on SillyTavern "disable", "delete", and "clean" hooks. Idempotent. */
export function onDisable() {
    if (!registration) {
        return;
    }

    registration.unregister();
    registration = null;
}

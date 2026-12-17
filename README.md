# Tensorwire for SillyTavern

Adds **Tensorwire** to SillyTavern's Chat Completion sources under **Custom Providers**.

Tensorwire is an OpenAI-compatible inference exchange for open-weight models on a fixed four-tier rate card (`https://api.tensorwire.ai/v1`). This extension fills in the endpoint, bearer authentication, and model discovery defaults so you only select Tensorwire, paste your API key, and connect.

## Requirements

- SillyTavern with Custom Providers API v1 support (see SillyTavern's Custom Providers docs for release or `staging` branch availability).
- A Tensorwire account and API key from <https://tensorwire.ai/dashboard#apikeys>.

## Install

1. In SillyTavern, open **Extensions > Install extension**.
2. Paste `https://github.com/tensorwire/sillytavern-tensorwire` and confirm.

## Connect

1. Open **API Connections** and set **API** to **Chat Completion**.
2. Under **Chat Completion Source**, pick **Tensorwire** in the **Custom Providers** group.
3. Enter your Tensorwire API key (`tw_live_...`), or select a saved key.
4. Click **Connect**, then keep `auto` (or another `auto:*` route) or pick any served model discovered from `/v1/models`.

## Models and routing

Before connecting, the extension offers Tensorwire's auto routes:

| Route | Tier |
| --- | --- |
| `auto` / `auto:standard` | Standard |
| `auto:agentic` | Standard (agentic) |
| `auto:capable` | Capable |
| `auto:highly-capable` | Highly capable |
| `auto:flagship` | Flagship |

After connecting, SillyTavern discovers all currently served model IDs from `https://api.tensorwire.ai/v1/models`. If your API key is scoped only to higher tiers (excluding Standard), `auto` is omitted from `/v1/models` and returns `403 model_not_allowed` until you pick a served model or matching `auto:*` route. See the full model list and fixed rate card at <https://tensorwire.ai/pricing>.

## Good to know

- Tensorwire serves `/v1/chat/completions` and accepts standard `max_tokens`.
- The extension stores no credentials and makes no network requests of its own; your key stays in SillyTavern's standard key manager.

## Support

- Documentation: <https://tensorwire.ai/docs#sdks>
- Contact and support: <https://tensorwire.ai/contact>
- Problems with SillyTavern itself belong in the [SillyTavern issue tracker](https://github.com/SillyTavern/SillyTavern/issues).

## License

AGPL-3.0

# dsh-idm-download

[English](README.md) · [中文](README.zh-CN.md)

A [DeepSeek Harness](https://github.com/deepseek-ai) (DSH) plugin that hands download tasks to **Internet Download Manager (IDM)** on Windows. It registers a model-callable tool `idm_download`; the plugin itself does not download anything — it launches `IDMan.exe` with the URL and IDM's documented command-line switches.

## Features

- Registers the `idm_download` tool for the agent.
- Uses IDM's official CLI: `idman.exe /d URL [/p path] [/f name] [/q] [/h] [/n] [/a]`.
- No shell string is built — arguments are passed as a raw argv array, so URLs/paths cannot be reinterpreted as shell metacharacters.
- Auto-detects IDM in the standard install locations; override with the `idmanPath` config field.
- Returns the exact command line used, for easy verification.

## Requirements

- Windows with [Internet Download Manager](https://www.internetdownloadmanager.com/) installed.
- DeepSeek Harness with plugin/bundle support (`dsh.plugin-manager`).

## Install in DSH

Install this directory as a bundle via the plugin manager (or the Plugins page). The bundle manifest is `cordis.patch.yml`:

```yaml
- insert:
    - id: idm-download
      name: '@watercold-lin0s/dsh-idm-download'
      config: {}
```

## Tool parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `url` | string | yes | Direct download URL (http/https/ftp). |
| `path` | string | no | Local directory to save into (IDM `/p`). |
| `filename` | string | no | Local file name (IDM `/f`). |
| `queue_only` | boolean | no | Add to queue without starting (IDM `/a`). Default `false`. |
| `quit_after` | boolean | no | Exit IDM after a successful download (IDM `/q`). Default `false`. |
| `hangup` | boolean | no | Hang up the connection after success (IDM `/h`). Default `false`. |
| `silent` | boolean | no | Silent mode, no IDM prompts (IDM `/n`). Default `true`. |

## Config

| Field | Description |
| --- | --- |
| `idmanPath` | Full path to `IDMan.exe`. If unset, the two standard install paths are checked. |

## License

MIT

# dsh-idm-download

[English](README.md) · [中文](README.zh-CN.md)

一个 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）插件，把下载任务交给 Windows 上的 **Internet Download Manager（IDM）**。它注册一个可由模型调用的工具 `idm_download`；插件本身不下载文件，只是用 URL 和 IDM 官方命令行参数启动 `IDMan.exe`。

## 功能

- 为智能体注册 `idm_download` 工具。
- 使用 IDM 官方命令行：`idman.exe /d URL [/p path] [/f name] [/q] [/h] [/n] [/a]`。
- 不拼接 shell 字符串 —— 参数以原始 argv 数组传递，URL/路径不会被当成 shell 元字符解释。
- 自动检测 IDM 的标准安装位置；可通过 `idmanPath` 配置项覆盖。
- 返回实际使用的完整命令行，便于核对。

## 要求

- Windows 系统，且已安装 [Internet Download Manager](https://www.internetdownloadmanager.com/)。
- 支持插件/bundle 的 DeepSeek Harness（`dsh.plugin-manager`）。

## 在 DSH 中安装

通过插件管理器（或插件页面）把本目录作为 bundle 安装。bundle 清单是 `cordis.patch.yml`：

```yaml
- insert:
    - id: idm-download
      name: '@watercold-lin0s/dsh-idm-download'
      config: {}
```

## 工具参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 是 | 直接下载链接（http/https/ftp）。 |
| `path` | string | 否 | 本地保存目录（IDM `/p`）。 |
| `filename` | string | 否 | 本地文件名（IDM `/f`）。 |
| `queue_only` | boolean | 否 | 只加入队列、不开始下载（IDM `/a`）。默认 `false`。 |
| `quit_after` | boolean | 否 | 下载成功后退出 IDM（IDM `/q`）。默认 `false`。 |
| `hangup` | boolean | 否 | 成功后挂断连接（IDM `/h`）。默认 `false`。 |
| `silent` | boolean | 否 | 静默模式，不弹出 IDM 提示（IDM `/n`）。默认 `true`。 |

## 配置

| 字段 | 说明 |
| --- | --- |
| `idmanPath` | `IDMan.exe` 的完整路径。未设置时会检查两个标准安装路径。 |

## 许可证

MIT

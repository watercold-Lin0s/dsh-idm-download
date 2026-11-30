// DSH host plugin: hand download tasks to Internet Download Manager (IDM).
// IDM is driven through its documented command line:
//   idman.exe /d URL [/p path] [/f name] [/q] [/h] [/n] [/a]
// Official reference: https://www.internetdownloadmanager.com/support/command_line.html

import fs from 'node:fs'
import { spawn } from 'node:child_process'

// Declare the host service dependency so ctx.get('tools') is allowed.
export const inject = ['tools']

const STANDARD_IDMAN_PATHS = [
  'C:\\Program Files (x86)\\Internet Download Manager\\IDMan.exe',
  'C:\\Program Files\\Internet Download Manager\\IDMan.exe',
]

function resolveIdman(configured) {
  if (typeof configured === 'string' && configured.trim()) return configured.trim()
  return STANDARD_IDMAN_PATHS.find((candidate) => fs.existsSync(candidate)) || null
}

// Raw argv array: never build a shell string, so URL/path arguments cannot be
// reinterpreted as shell metacharacters.
function buildArgs({ url, path, filename, queueOnly, quitAfter, hangup, silent }) {
  const args = []
  if (silent !== false) args.push('/n')
  args.push('/d', url)
  if (path) args.push('/p', path)
  if (filename) args.push('/f', filename)
  if (queueOnly) args.push('/a')
  if (quitAfter) args.push('/q')
  if (hangup) args.push('/h')
  return args
}

export function apply(ctx, config = {}) {
  const executable = resolveIdman(config.idmanPath)

  return ctx.effect(() => {
    const definition = {
      name: 'idm_download',
      description:
        'Hand a file URL to Internet Download Manager (IDM) on this Windows machine for accelerated downloading. Returns the exact command line used. IDM must already be installed.',
      parameters: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            description: 'Direct download URL (http/https/ftp). Required.',
          },
          path: {
            type: 'string',
            description:
              'Optional local directory to save into. Maps to IDM /p. Leave unset to use the IDM default download folder.',
          },
          filename: {
            type: 'string',
            description:
              'Optional local file name. Maps to IDM /f. Leave unset to let IDM derive the name from the URL.',
          },
          queue_only: {
            type: 'boolean',
            description:
              'Add to the IDM queue without starting. Maps to IDM /a. Default false (download starts).',
          },
          quit_after: {
            type: 'boolean',
            description: 'Ask IDM to exit after a successful download. Maps to IDM /q. Default false.',
          },
          hangup: {
            type: 'boolean',
            description:
              'Ask IDM to hang up the connection after success. Maps to IDM /h. Default false.',
          },
          silent: {
            type: 'boolean',
            description: 'Silent mode: IDM asks no questions. Maps to IDM /n. Default true.',
          },
        },
        required: ['url'],
        additionalProperties: false,
      },
      output: {
        schema: { type: 'string' },
        render: (_args, value) => [{ type: 'text', text: String(value) }],
      },
      execute: async (input) => {
        const url = typeof input?.url === 'string' ? input.url.trim() : ''
        if (!url) return 'Error: url is required.'

        const args = buildArgs({
          url,
          path: typeof input.path === 'string' ? input.path : undefined,
          filename: typeof input.filename === 'string' ? input.filename : undefined,
          queueOnly: input.queue_only === true,
          quitAfter: input.quit_after === true,
          hangup: input.hangup === true,
          silent: input.silent !== false,
        })

        const exe = resolveIdman(config.idmanPath)
        if (!exe) {
          return [
            'IDM was not found on this machine.',
            'Install Internet Download Manager, or set the plugin config field "idmanPath" to the full path of IDMan.exe.',
          ].join('\n')
        }

        try {
          const child = spawn(exe, args, {
            detached: true,
            stdio: 'ignore',
            windowsHide: true,
          })
          child.once('error', () => {}) // detached process: no failure should crash the host
          child.unref()
        } catch (error) {
          return `Failed to launch IDM: ${error?.message || String(error)}`
        }

        const lines = [
          `IDM task submitted: ${url}`,
          `Command: ${exe} ${args.join(' ')}`,
        ]
        lines.push(
          input.queue_only === true
            ? 'Added to the IDM queue without starting.'
            : 'IDM started the download (it will launch first if not running).',
        )
        return lines.join('\n')
      },
    }

    const dispose = ctx.tools.register(definition)
    return () => {
      if (typeof dispose === 'function') dispose()
    }
  })
}

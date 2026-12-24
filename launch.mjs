import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import dotenv from 'dotenv'
dotenv.config({ quiet: true })
const port = Number(process.env.PORT) || 5173
const url = 'http://127.0.0.1:' + port
async function running() {
  try {
    const res = await fetch(url + '/api/status', { signal: AbortSignal.timeout(1000) })
    return (await res.json()).app === 'zhijie-ai'
  } catch {
    return false
  }
}
async function launch() {
  const browser = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].find((p) => p && existsSync(p))
  if (!browser) {
    console.log('请先设置 CHROME_PATH 指向可用的 Chrome 或 Edge。')
    return
  }
  const args = [
    '--user-data-dir=' + resolve('.study-profile'),
    '--disk-cache-dir=' + resolve('.study-cache'),
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-sync',
    '--disable-background-networking',
    '--app=' + url,
  ]
  if (process.argv.includes('--verify')) {
    console.log('已验证启动参数', args)
    return
  }
  const ui = spawn(browser, args, { detached: true, stdio: 'ignore' })
  ui.unref()
}
if (await running()) {
  console.log('本机服务已就绪。')
  await launch()
} else {
  const server = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts', '--prod'], {
    stdio: 'inherit',
  })
  let ready = false
  for (let i = 0; i < 70 && server.exitCode === null; i++) {
    await delay(200)
    if (await running()) {
      ready = true
      break
    }
  }
  if (!ready) {
    console.error('启动失败，请检查端口和终端提示。')
    server.kill()
    process.exitCode = 1
  } else {
    console.log('关闭本窗口将停止服务。')
    await launch()
  }
}

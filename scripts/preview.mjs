import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const args = process.argv.slice(2)
const port = Number(args[0] ?? 3000)
const bindIndex = args.indexOf('--bind')
const host = bindIndex < 0 ? '127.0.0.1' : args[bindIndex + 1]
if (!Number.isInteger(port) || port < 1 || port > 65535 || !host) {
  throw new Error('用法：npm run preview -- [端口] [--bind 地址]')
}

const root = resolve('dist')
await stat(resolve(root, 'index.html')).catch(() => {
  throw new Error('未找到 dist/index.html，请先运行 npm run build。')
})
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const file = resolve(root, `.${path}`)
    if (file !== root && !file.startsWith(root + sep)) {
      response.writeHead(403).end()
      return
    }
    let data
    let selected
    for (const candidate of [file, file + '.html', resolve(file, 'index.html')]) {
      try {
        data = await readFile(candidate)
        selected = candidate
        break
      } catch (error) {
        if (!['ENOENT', 'EISDIR', 'ENOTDIR'].includes(error.code)) throw error
      }
    }
    if (!selected) {
      response.writeHead(404, { 'Content-Type': mime['.html'] })
      response.end(request.method === 'HEAD' ? undefined : await readFile(resolve(root, '404.html')))
      return
    }
    response.writeHead(200, { 'Content-Type': mime[extname(selected)] ?? 'application/octet-stream' })
    response.end(request.method === 'HEAD' ? undefined : data)
  } catch {
    response.writeHead(400).end('Bad request')
  }
})
server.on('error', error => { console.error(error.message); process.exitCode = 1 })
server.listen(port, host, () => console.log(`预览地址：http://${host}:${port}`))

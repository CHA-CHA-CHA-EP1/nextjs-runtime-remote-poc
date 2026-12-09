// จำลอง CDN: portal -> :3000, secondary remote -> :4000 (เปิด CORS, manifest no-cache)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' }
const serve = (dir, port) => http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'
  let f = path.join(dir, p); if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html'
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found') }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream',
    'access-control-allow-origin': '*', 'cache-control': 'no-cache' })
  fs.createReadStream(f).pipe(res)
}).listen(port, () => console.log(dir, '->', `http://localhost:${port}`))
serve('portal/out', 3000); serve('secondary/dist/remote', 4000)

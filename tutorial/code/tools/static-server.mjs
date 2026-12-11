// server ไฟล์ static แบบเล็กที่สุด ไว้จำลองการ deploy ในเครื่อง
//   node static-server.mjs <โฟลเดอร์> <port>                     ไม่ส่ง header CORS (จำลองลืมตั้งค่า)
//   node static-server.mjs <โฟลเดอร์> <port> cors <origin>       ส่ง header CORS อนุญาต origin ที่ระบุ
//   เติม nocache ต่อท้ายได้ เพื่อส่ง Cache-Control: no-cache
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const [dir, portArg, mode, origin] = process.argv.slice(2)
const root = path.resolve(dir)
const port = Number(portArg)
const noCache = process.argv.includes('nocache')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' }

http
  .createServer((req, res) => {
    let p = req.url.split('?')[0]
    if (p === '/') p = '/index.html'
    const file = path.join(root, p)
    if (!file.startsWith(root) || !fs.existsSync(file)) {
      res.writeHead(404)
      return res.end('not found')
    }
    const headers = { 'content-type': types[path.extname(file)] || 'application/octet-stream' }
    if (mode === 'cors') headers['access-control-allow-origin'] = origin || '*'
    if (noCache) headers['cache-control'] = 'no-cache'
    res.writeHead(200, headers)
    fs.createReadStream(file).pipe(res)
  })
  .listen(port, () => console.log(`${dir} -> http://localhost:${port}  (cors: ${mode === 'cors' ? origin || '*' : 'ไม่ส่ง'})`))

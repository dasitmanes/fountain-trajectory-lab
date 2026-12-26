import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const dir = fileURLToPath(new URL('.',import.meta.url))
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.csv':'text/csv','.png':'image/png','.md':'text/plain'}
const port = Number(process.env.PORT || 4173)
export default createServer(async (req,res) => {
  try {
    const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1) || 'index.html'
    const file = name.startsWith('inputs/') || name.startsWith('reference/') ? name : 'reference/' + name
    if (!['GET','HEAD'].includes(req.method) || /[\\:]/.test(file) || file.split('/').includes('..')) throw Error()
    const bytes = await readFile(path.join(dir,file))
    res.writeHead(200,{'Content-Type': (types[path.extname(file)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(req.method==='HEAD'?undefined:bytes)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))

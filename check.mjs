import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const files = JSON.parse(readFileSync('manifest.json','utf8')).files
for(const [name, hash] of Object.entries(files)){
  if(createHash('sha256').update(readFileSync(name)).digest('hex')!==hash)throw Error('Changed file: '+name)
}
for(const file of ['brief.md','rubric.csv','reference/index.html','reference/README.md','SOURCES.csv','RIGHTS.md','topic.md','matrix.csv','server.mjs','evidence/390.png','evidence/1280.png']){
  if(!files[file])throw Error('Missing: '+file)
}
if(!readdirSync('inputs').length)throw Error('Empty inputs')
console.log('1 brief / 1 input set / 1 runnable reference / 1 rubric. Verified SHA-256 for',Object.keys(files).length,'files. No missing files.')

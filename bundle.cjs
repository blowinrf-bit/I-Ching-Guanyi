/* Run node bundle.cjs from any directory after editing a chapter. */
const fs=require('node:fs'),path=require('node:path')
const base=path.join(__dirname,'dist')
const bytes=file=>fs.readFileSync(path.join(base,file))
const read=file=>bytes(file).toString('utf8').replace(/\r\n/g,'\n')
const data=file=>'data:'+(file.endsWith('woff')?'font/woff':'image/svg+xml')+';base64,'+bytes(file).toString('base64')
const art=Object.fromEntries(fs.readdirSync(base).filter(name=>/\.(webp|txt)$/i.test(name)).map(file=>[file,bytes(file).toString('base64')]))
const special='<script id="gy-record" type="application/json">null</script>\n<script id="gy-pictures" type="application/json">'+JSON.stringify(art)+'</script>\n'
const css=file=>read(file).replace(/url\(['"]?([^()'"]+)['"]?\)/g,(_,s)=>s==='springtown.webp'?'var(--swallow)':'url("'+data(s)+'")')
const digest=source=>require('node:crypto').createHash('sha256').update(source).digest('hex').slice(0,12)
const template=read('index.html').replace(/\?v=[0-9a-f]{12}(?=")/g,'').replace(/ data-book-rev="[0-9a-f]{12}"/,'')
const html=template
 .replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src data: blob:; font-src data:">`)
 .replace(/<link rel="preload"[^>]+>\n?/g,'')
 .replaceAll('seal.svg',data('seal.svg'))
 .replace(/<link rel="stylesheet" href="([\w.-]+)">/g,(_,file)=>'<style>\n'+css(file)+'\n</style>')
 .replaceAll('<script>','<script data-gy>')
 .replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>{
   const js=read(file)
   if(/<\/script\b/i.test(js))throw Error('Unescaped script end in '+file)
   return (file==='volume.js'?special:'')+'<script data-gy="'+file+'">\n'+js+'\n</script>'
 })
if(/<script src=|<link rel="stylesheet"/i.test(html)||!html.includes('id="gy-pictures"'))throw Error('Missing asset binding')
fs.writeFileSync(path.join(base,'guanyi.html'),html)
// Refresh only the changed online assets. The portable edition has no remote dependencies.
const online=template.replace('<html lang="zh-Hans">','<html lang="zh-Hans" data-book-rev="'+digest(html)+'">')
 .replace(/((?:src|href)=")([\w.-]+\.(?:js|css))"/g,(_,prefix,file)=>prefix+file+'?v='+digest(bytes(file))+'"')
fs.writeFileSync(path.join(base,'index.html'),online)
console.log('Single HTML:',Buffer.byteLength(html),'bytes,',Object.keys(art).length,'embedded plates + licenses')

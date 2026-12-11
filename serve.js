// Tiny static server: `node serve.js` then open http://localhost:5173
const http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep)||!path.extname(f))f=path.join(f,'index.html');
 if(!f.startsWith(__dirname)){s.writeHead(403);return s.end()}
 fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('Not found')}s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(d)})
}).listen(5173,()=>console.log('http://localhost:5173'));

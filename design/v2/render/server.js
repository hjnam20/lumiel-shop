const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
http.createServer((q,s)=>{
  const u=new URL(q.url,'http://x');
  if(q.method==='POST'&&u.pathname==='/save'){
    const n=path.basename(u.searchParams.get('name')||'x.bin');
    const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const b=Buffer.concat(c);fs.writeFileSync(path.join(root,'out',n),b);s.end(String(b.length));});return;
  }
  let p=u.pathname==='/'?'/index.html':u.pathname;
  const f=path.join(root,path.normalize(p));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.statusCode=404;return s.end('no');}
  const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream';
  s.setHeader('content-type',t);s.setHeader('cache-control','no-store');s.end(fs.readFileSync(f));
}).listen(4177,'127.0.0.1',()=>console.log('up 4177'));

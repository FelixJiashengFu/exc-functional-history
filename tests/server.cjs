// Restricted local fixture, also useful for checking the published directory prefix.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const prefix = '/exc-functional-history/';
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
async function serve() {
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = pathname.slice(prefix.length) || 'index.html';
    if (pathname === '/favicon.ico') return response.writeHead(204).end();
    if (pathname === '/embed.html') {
      return response
        .writeHead(200, { 'Content-Type': 'text/html' })
        .end(
          '<!doctype html><iframe src="' +
            prefix +
            '?lang=en&embed=1#ks" width="960" height="700"></iframe>' +
            '<button id="update">Update</button><output></output>' +
            '<script>const child=document.querySelector("iframe");' +
            'window.onmessage=e=>{if(e.source===child.contentWindow && e.origin===location.origin) document.querySelector("output").textContent=JSON.stringify(e.data)};' +
            'document.querySelector("button").onclick=()=>child.contentWindow.postMessage({type:"exc-host",lang:"de",node:"pbe",theme:"dark"},location.origin);</script>'
        );
    }
    const type = contentTypes[path.extname(file)];
    if (
      !pathname.startsWith(prefix) ||
      !type ||
      !/^(?:index\.html|(?:assets|content)\/[\w./-]+)$/.test(file) ||
      file.includes('..')
    ) {
      return response.writeHead(404).end();
    }
    fs.readFile(path.join(__dirname, '..', file), (err, data) => {
      if (err) return response.writeHead(404).end();
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(data);
    });
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  return { server, origin, url: origin + prefix };
}
module.exports = serve;
if (require.main === module) serve().then(({ url }) => console.log(url));

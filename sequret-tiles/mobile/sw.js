// Built from the exact contents of a single release. No external requests or player data.
'use strict';
const scope = self.registration.scope;
const namespace = 'sequret-tiles|' + scope + '|';
const current = namespace + '332e7e20b0ac4710e513';
const files = {"apple-touch-icon.png": "cf56227eb2b0e4375432ff32f9bfda5f233cb6747b835ece269331537b1b617b", "icon-192.png": "7f0202cc2ed2ab48975c32e89d644cb6b9832dda573404f97a59dc654142c149", "icon-512.png": "e8bdc3dfce47f2acd2aa203b01e2008fed345dab7daeda7b825ca67fb3040537", "index.html": "012d6f12b34b71010d1a000bb0c11d048793de12102552766934474fb451cb43", "manifest.webmanifest": "f3c9e9219f70d04ad4f0755b8c91015f1d4460440cce98a48f87b3e2b8d687dd"};

async function verify(name) {
  const url = new URL(name, scope).href;
  const response = await fetch(url, {cache: 'no-store', redirect: 'error', credentials: 'omit'});
  if (!response.ok) throw new Error('Missing ' + name);
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  const checksum = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (checksum !== files[name]) throw new Error('Incomplete deployment of ' + name);
  return [url, response];
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const responses = await Promise.all(Object.keys(files).map(verify));
    const cache = await caches.open(current);
    await Promise.all(responses.map(([url, response]) => cache.put(url, response)));
  })());
});

// Let existing games finish on the old version. Activate once the old clients close.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(namespace) && key !== current)
                          .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const relative = request.url.slice(scope.length).split(/[?#]/, 1)[0] || 'index.html';
  if (!Object.prototype.hasOwnProperty.call(files, relative)) return;
  const url = new URL(relative, scope).href;
  event.respondWith(caches.open(current).then(cache => cache.match(url))
    .catch(() => null).then(cached => cached || fetch(request)));
});

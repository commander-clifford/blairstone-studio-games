// Built from the exact contents of a single release. No external requests or player data.
'use strict';
const scope = self.registration.scope;
const namespace = 'sequret-tiles|' + scope + '|';
const current = namespace + '337751e3af3cc9448671';
const files = {"apple-touch-icon.png": "6796877aa977598870452a5af03c0440c7ae372e14bb0c03e23e9d8a229f682e", "icon-192.png": "aff713dae800ba01f2ac341fafd2be3c2a58883b9aa7ae1acce679bbcdc9315d", "icon-512.png": "8a7223cb2476b179062a5ea4ef73386df57aa0ec8cd9627cec9628caf8d02685", "index.html": "b3ff3a0afb2dd566f3f028d233bbf9667e888e344be0ae53c524d8dd61a948bc", "manifest.webmanifest": "c32ab82e5ff4774d5a8dd83db174b0f1a4117d622df5b7b24b9b8e89eb802294"};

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

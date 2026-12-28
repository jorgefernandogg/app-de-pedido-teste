// Mostra o aviso de andamento quando a página está fechada. O conteúdo já chega decifrado pelo navegador.
// O registro é um por loja, em aviso/<código da loja>/, porque cada loja assina os próprios avisos.
const loja = new URL(self.registration.scope).pathname.split('/').at(-2);
const pagina = new URL('../../', self.registration.scope).href;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('push', (e) => {
  const [titulo, texto, numero] = (e.data?.text() ?? '').split('\u001f');
  // O navegador exige mostrar algo a cada aviso.
  e.waitUntil(self.registration.showNotification(titulo || 'Seu pedido', { body: texto || 'O andamento mudou.', tag: 'pedido-' + numero, renotify: true, lang: 'pt-BR' }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const minha = abertas.find((c) => c.url.startsWith(pagina) && c.url.endsWith('#loja=' + loja));
    await (minha ? minha.focus() : self.clients.openWindow(pagina + '#loja=' + loja));
  })());
});

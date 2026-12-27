// PWA icons: serve the red logo as true square PNGs (192x192 / 512x512)
// from this origin, so Chrome accepts the app as installable.
export default async function handler(req, res) {
  const size = ['180','192','512'].includes(req.query.size) ? Number(req.query.size) : 512;
  const src = 'https://images.weserv.nl/?url=zeev-sport2.zeev182.workers.dev/zeev-nissim-physical-education.webp'
    + '&w=' + size + '&h=' + size + '&fit=contain&bg=ffffff&output=png';
  try {
    const r = await fetch(src);
    if (!r.ok) throw new Error('icon upstream ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.status(200).send(buf);
  } catch (e) {
    res.status(502).send('icon unavailable');
  }
}

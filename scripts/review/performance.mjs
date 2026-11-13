// Local cold-cache measurements, not a substitute for production field data.
// node scripts/review/performance.mjs [--base http://localhost:3101] [--out review-shots/performance.json]
import { writeFileSync } from 'node:fs'
import { launch, evaluate, openWithSkin, sleep } from './cdp.mjs'
import { SKINS } from './skins.mjs'
const args = process.argv.slice(2)
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback
const base = option('--base', 'http://localhost:3101')
const cdp = await launch()
const rows = []
try {
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__metrics={lcp:0,cls:0};
    new PerformanceObserver(l=>{for(const e of l.getEntries())window.__metrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});
  ` })
  for (const skin of SKINS) for (const width of [390, 1440]) {
    await cdp.send('Network.clearBrowserCache')
    await openWithSkin(cdp, { base, path: '/', skin, width })
    await sleep(1200)
    const metrics = await evaluate(cdp, `(() => {
      const resources=performance.getEntriesByType('resource');
      const fonts=resources.filter(r=>/\\.woff2/.test(r.name));
      const images=resources.filter(r=>r.initiatorType==='img'||r.name.includes('/_next/image'));
      return {...window.__metrics, fontRequests:fonts.length, fontBytes:fonts.reduce((s,r)=>s+r.encodedBodySize,0),
        imageRequests:images.length,imageBytes:images.reduce((s,r)=>s+r.encodedBodySize,0),
        images:[...document.images].filter(i=>i.complete&&i.naturalWidth).map(i=>({width:i.clientWidth,natural:i.naturalWidth,src:i.currentSrc})),
        fonts:fonts.map(r=>({url:r.name,bytes:r.encodedBodySize}))};
    })()`)
    rows.push({ skin, width, ...metrics })
    console.log(`${skin} ${width}: LCP ${Math.round(metrics.lcp)}ms CLS ${metrics.cls.toFixed(4)}, fonts ${metrics.fontRequests}/${metrics.fontBytes}B images ${metrics.imageRequests}/${metrics.imageBytes}B`)
  }
} finally { await cdp.close() }
writeFileSync(option('--out', 'review-shots/performance.json'), JSON.stringify(rows, null, 2))

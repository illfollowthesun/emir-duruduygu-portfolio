// Gallery tabs and viewer keys in every skin at both handoff widths; newsletter UI is stubbed.
import assert from 'node:assert/strict'
import { launch, evaluate, openWithSkin, sleep } from './cdp.mjs'
import { SKINS } from './skins.mjs'
const base = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : 'http://localhost:3101'
const cdp = await launch()
try {
  for (const skin of SKINS) for (const width of [390, 1440]) {
    await openWithSkin(cdp, { base, path: '/gallery', skin, width })
    assert.equal(await evaluate(cdp, `(() => {document.querySelector('#tab-mood').click();return true})()`), true)
    await sleep(200)
    assert.equal(await evaluate(cdp, `location.hash`), '#moodboard')
    await openWithSkin(cdp, { base, path: '/gallery/p01', skin, width })
    await evaluate(cdp, `window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))`)
    await sleep(700)
    assert.equal(await evaluate(cdp, 'location.pathname'), '/gallery/p02')
    await evaluate(cdp, `window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`)
    await sleep(700)
    assert.equal(await evaluate(cdp, 'location.pathname'), '/gallery')
    console.log(`PASS ${skin} ${width}: moodboard tab, next photograph, Escape`)
  }
  await openWithSkin(cdp, { base, path: '/', skin: 'original', width: 390 })
  await cdp.send('Fetch.enable', { patterns: [{urlPattern:'*/api/newsletter',requestStage:'Request'}] })
  cdp.on('Fetch.requestPaused', p=>cdp.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from('{"ok":true}').toString('base64')}))
  await evaluate(cdp, `(() => {const f=[...document.forms].find(f=>f.textContent.includes('Subscribe'));f.querySelector('[name=email]').value='review@example.com';f.requestSubmit();return true})()`)
  await sleep(500)
  assert.equal(await evaluate(cdp, `document.body.textContent.includes('Subscribed ✓')`), true)
  console.log('PASS newsletter success state (intercepted; no subscription created)')
} finally { await cdp.close() }

// Only invalid requests and honeypots: these cannot send mail or subscribe anyone.
for (const endpoint of ['contact', 'newsletter']) {
  const send = body=>fetch(`${base}/api/${endpoint}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  assert.equal((await send({email:'invalid'})).status,400)
  assert.equal((await send({email:'review@example.com',message:'Review',website:'bot'})).status,200)
  console.log(`PASS /api/${endpoint}: validation and honeypot`)
}
for (const path of ['/feed.xml','/sitemap.xml','/robots.txt']) {
  assert.equal((await fetch(base+path)).status,200)
  console.log(`PASS ${path}`)
}
const redirect = await fetch(`${base}/portfolio`,{redirect:'manual'})
assert.equal(redirect.status,308)
assert.ok(redirect.headers.get('location').endsWith('/gallery'))
console.log('PASS /portfolio redirect')

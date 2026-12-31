// Preview-only interaction and alignment tests. Start the static server on 4173 first.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
for (const engine of [chromium, webkit]) {
 const browser = await engine.launch()
 try {
  const page = await browser.newPage({ reducedMotion:'reduce' })
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5000)
  await page.goto('http://127.0.0.1:4173/')
  const click = text=>page.getByRole('button',{name:text,exact:true}).first().click()
  for (const [width,height] of [[320,680],[390,844],[430,932],[844,390],[768,1024],[1024,768],[1194,834],[1440,900]]) {
   await page.setViewportSize({width,height})
   await page.waitForSelector('nav button')
   assert.equal(await page.locator('nav button').count(),5)
   const metrics=await page.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    centers:[...document.querySelectorAll('nav button')].map(b=>{
     const r=b.getBoundingClientRect(),i=b.querySelector('svg').getBoundingClientRect(),t=b.querySelector('span').getBoundingClientRect()
     return [Math.abs(i.top+i.height/2-r.top-r.height/2),t.bottom-r.bottom]
    })
   }))
   console.log(engine.name(),width,JSON.stringify(metrics))
   assert.ok(metrics.overflow<=1 && metrics.centers.every(([delta,bottom])=>delta<1&&bottom<=1))
  }
  await page.setViewportSize({width:390,height:844})
  await click('灯光开启')
  assert.equal(await page.locator('[data-device]').count(),2)
  await click('首页')
  await click('客厅落地灯详情')
  await click('15 分')
  await click('取消定时')
  await click('关闭详情')
  await click('客厅纱帘详情')
  await click('全关')
  await click('半开')
  await click('关闭详情')
  await click('智能')
  await click('自动化')
  await click('执行日落时打开落地灯')
  await click('记录')
  await page.getByText('日落时打开落地灯',{exact:true}).first().waitFor()
  await click('我的')
  await click('进入待机时钟')
  await click('唤醒控制台')
  await click('首页')
  await page.setViewportSize({width:1194,height:834})
  await page.locator('.t-place').first().waitFor({state:'visible'})
  await click('客厅空调详情')
  await click('制热')
  await click('升高温度')
  await click('关闭详情')
  assert.deepEqual(errors,[])
 } finally { await browser.close() }
}
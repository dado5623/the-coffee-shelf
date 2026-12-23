import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for navn,m,pos in(('lys','light',(56.1362,8.9745)),('moerk','dark',(55.6890,12.5560))):
      c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=m,locale='da-DK',timezone_id='Europe/Copenhagen',has_touch=True,is_mobile=True,geolocation={'latitude':pos[0],'longitude':pos[1]},permissions=['geolocation'],service_workers='block')
      p=await c.new_page();p.on('pageerror',lambda e:print('FEJL',e));p.on('console',lambda x:print('konsol',x.type,x.text[:200]) if x.type in('error','warning') else None);p.on('requestfailed',lambda r:print('tabt',r.url[:120],r.failure))
      await p.goto('http://localhost:8000/?eks');await p.wait_for_timeout(800)
      await p.click('#tabs [data-v=opdag]');await p.click('[data-a=naermig]');await p.wait_for_timeout(9000);await p.screenshot(path=f'ud/{navn}1.png')
      await p.click('.kortlille');await p.wait_for_timeout(6000);await p.screenshot(path=f'ud/{navn}2.png')
      k=await p.locator('.kortstor').bounding_box();x,y=k['x']+k['width']/2,k['y']+k['height']/2
      await p.mouse.move(x,y)
      for _ in range(4):await p.mouse.wheel(0,-300);await p.wait_for_timeout(400)
      await p.wait_for_timeout(5000);await p.screenshot(path=f'ud/{navn}3.png')
      for dx,dy in((0,0),(30,0),(-30,20),(60,-40),(-70,-30),(90,40),(0,80)):
        await p.touchscreen.tap(x+dx,y+dy);await p.wait_for_timeout(500)
        if await p.locator('.kvalgt').count():print('valgt',(await p.inner_text('.kvalgt')).replace('\n',' / '));break
      await p.screenshot(path=f'ud/{navn}4.png');print(navn,await p.locator('#stedliste h2').inner_text());await c.close()
    await b.close()
asyncio.run(main())

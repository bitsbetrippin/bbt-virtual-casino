"""Offline cabinet-only checks. No server, credentials, wallet or network."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

source = Path('dist/BBT-Classic-777.html').read_text(encoding='utf8')
with sync_playwright() as p:
    browser = p.chromium.launch()
    for gpu in (False, True):
        page = browser.new_page(viewport={'width':1440,'height':860})
        page.set_default_timeout(9000)
        page.on('pageerror', lambda err: print('Demo exception', err))
        # Exercise each path independently. The production code prefers the
        # projected fallback on machines with no hardware acceleration.
        page.evaluate("""gpu=>{
            const raw=HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext=function(kind,options){
                if(kind==='webgl2'){
                    if(!gpu)return null
                    return raw.call(this,kind,{...options,failIfMajorPerformanceCaveat:false})
                }
                return raw.call(this,kind,options)
            }
        }""",gpu)
        page.set_content(source)
        expect(page.locator('.c7-drums canvas')).to_have_count(3)
        renderer = page.locator('.c7-drums > div').first.get_attribute('data-engine')
        print('Demo',renderer,flush=True)
        assert renderer==('WebGL2' if gpu else 'projected')
        if gpu:
            page.screenshot(path='production/dist/review-gpu.jpg',quality=83)
        for w,h in [(320,640),(375,812),(390,860),(768,1024),(844,390),(1440,860)]:
            page.set_viewport_size({'width':w,'height':h})
            dims=page.locator('.classic').evaluate("""el=>[el.clientWidth,el.scrollWidth,
                ...Array.from(el.querySelectorAll('button,select,output,canvas')).filter(n=>
                n.getBoundingClientRect().right>el.clientWidth+1).map(n=>n.className)]""")
            assert dims[0]==dims[1] and len(dims)==2,(w,h,dims)
        page.get_by_role('button',name='Decrease bet').click()
        expect(page.locator('[data-stake]')).to_have_text('0.75')
        page.get_by_role('button',name='Pull lever').click()
        expect(page.locator('.c7-go')).to_be_disabled()
        expect(page.locator('[data-status]')).to_contain_text('Net',timeout=9000)
        print('Spin',renderer,'fps',page.locator('.classic').get_attribute('data-fps'))
        page.emulate_media(reduced_motion='reduce')
        page.get_by_role('button',name='Spin',exact=True).click()
        expect(page.locator('[data-status]')).to_contain_text('Net')
        page.get_by_role('button',name='Reset demo').click()
        expect(page.locator('[data-credit]')).to_have_text('5,000.00')
        page.close()
    browser.close()

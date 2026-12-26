"""Replay every feature path offline with no account or server privileges."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':1440,'height':960})
    page.set_default_timeout(10000)
    errors=[]
    def failure(exc):
        print('Cabinet error',str(exc)[:135],flush=True)
        errors.append(str(exc))
    page.on('pageerror',failure)
    page.set_content(Path('dist/BBT-Cloverforge.html').read_text(encoding='utf8'))
    root=page.locator('.forge')
    expect(root).to_be_visible()
    def capture(name):
        if os.getenv('FORGE_REVIEW'):
            page.screenshot(path='production/dist/cabinet-'+name+'.jpg',quality=91)
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    counter=0
    def settled():
        global counter
        counter+=1
        expect(root).to_have_attribute('data-sequence',str(counter),timeout=10000)
        expect(page.locator('[data-event]')).not_to_contain_text('Interrupted')
    capture('desktop')
    for d in [1,5,10,25,100,200,500]:
        page.get_by_label('Denomination',exact=True).select_option(str(d))
        for level in range(1,6):
            click(str(level)+'×')
            expect(page.locator('[data-cost]')).to_have_text(f'{88*d*level/100:,.2f}')
            expect(page.locator('[data-jack="3"]')).to_have_text(f'{88*d*level*500/100:,.2f}')
    print('35 bet totals and Grand meters passed',flush=True)
    click('Reset demo')
    for w,h in [(320,640),(390,860),(430,932),(768,1024),(1440,960),(2160,3840)]:
        page.set_viewport_size({'width':w,'height':h})
        dims=root.evaluate("""e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,
          ...Array.from(e.querySelectorAll('.cf-meters output,.cf-prize output,.cf-spin,.cf-ribbon span'))
           .filter(n=>n.scrollWidth>n.clientWidth+3 && n.clientWidth>0).map(n=>n.textContent)]""")
        print('Viewport',w,dims,flush=True)
        assert dims[0]==dims[1] and dims[2]+1>=dims[3] and len(dims)==4,dims
        if w==390:capture('phone')
        if w==768:capture('portrait')
    # Let the new viewport's resize observer and static landscape settle.
    page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(0))))')
    click('Spin')
    settled()
    assert float(root.get_attribute('data-fps'))>0
    print('UHD callback fps',root.get_attribute('data-fps'),'peak gap',root.get_attribute('data-gap'),flush=True)
    click('Reset demo')
    click('Spin')
    settled()
    print('Second UHD callback fps',root.get_attribute('data-fps'),'peak gap',root.get_attribute('data-gap'),flush=True)
    assert page.locator('.cf-track:visible').count()==0
    page.set_viewport_size({'width':540,'height':1024})
    click('Paytable')
    expect(page.locator('[data-rules]')).to_contain_text('fps average')
    expect(page.locator('.cf-pays canvas')).to_have_count(8)
    click('Close')
    for demo in ['Strike','Pot','Bloom','Blaze','Gale','Mini','Minor','Major','Grand']:
        if demo=='Blaze':page.emulate_media(reduced_motion='reduce')
        page.get_by_label('Bonus tour').select_option(label=demo)
        settled()
        if demo=='Strike':
            expect(page.locator('[data-event]')).to_contain_text('Lucky Strike')
        elif demo=='Pot':
            expect(page.locator('[data-event]')).to_contain_text('Full pot')
        elif demo in ['Bloom','Blaze','Gale']:
            if demo=='Bloom':capture('pick')
            click('Ingot 2')
            settled()
            expect(page.locator('[data-math]')).to_contain_text(demo)
            click('Free spin')
            settled()
            if demo=='Bloom':
                expect(page.locator('[data-ways]')).to_have_text('3,125 ways')
                capture('bloom')
                page.emulate_media(reduced_motion='reduce')
            n=1
            while page.get_by_role('button',name='Free spin').count() and n<=10:
                click('Free spin')
                settled()
                n+=1
            assert n in [6,8,10]
        else:
            if demo=='Mini':capture('vault')
            for j in range(1,10):
                click('Rune '+str(j))
                settled()
                if page.locator('.cf-choice').is_hidden():break
            expect(page.locator('[data-event]')).to_contain_text(demo+' jackpot')
        print('Path verified',demo,flush=True)
    if os.getenv('FORGE_REVIEW'):
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':2160,'height':3840})
        click('Reset demo')
        # Profile layer costs separately from the full-cabinet measurements.
        for label,css in [('no weather','.cf-weather'),('no backdrop','.forge:before'),('bare reels','.cf-effects,.cf-weather,.cf-sky,.cf-pot,.forge:before')]:
            style=page.add_style_tag(content=css+'{visibility:hidden!important}')
            click('Spin')
            settled()
            print('Layer probe only',label,root.get_attribute('data-fps'),flush=True)
            style.evaluate('el=>el.remove()')
            click('Reset demo')
    assert not errors
    browser.close()

"""Use only with a disposable local practice database."""
import os, uuid
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (1440,390):
        page = browser.new_page(viewport={'width':width,'height':820})
        page.set_default_timeout(4500)
        page.goto('http://127.0.0.1:8787')
        def click(name):
            page.get_by_role('button',name=name,exact=True).click()
        def ready():
            page.wait_for_selector('#actions button')
        for i in range(18):
            if width==1440:
                page.locator('#all').click()
                item=page.locator('li button').nth(i)
            else:
                zone=[0,0,0,1,1,1,2,3,4,5,6,7,8,9,9,10,10,11][i]
                page.locator('.pin').nth(zone).click()
                item=page.locator('li button').nth([0,1,2,0,1,2,0,0,0,0,0,0,0,0,1,0,1,0][i])
            title=item.inner_text().split(' / ')[-1]
            item.click()
            ready()
            assert page.locator('#title').inner_text()==title
            click('Spin' if i<6 else 'Red' if i<8 else 'Roll' if i==12 else 'Player' if i==14 else 'Deal')
            ready()
            if i==15:
                page.reload()
                page.locator('header button:last-child').click()
                ready()
                assert page.locator('#title').inner_text()==title
            if i>=15:
                page.locator('#table button').first.click()
                click('Draw')
                ready()
            for _ in range(100):
                if any(x in page.locator('#message').inner_text() for x in ['Lost','Returned','Push']): break
                click('Stand' if i<12 else 'Roll' if i==12 else 'Check')
                ready()
            else: raise AssertionError(title)
            assert page.locator('.cabinet').evaluate('el=>el.scrollWidth<=el.clientWidth')
            print(width,title,flush=True)
            click('Floor')
        page.close()
    browser.close()
    api=p.request.new_context(base_url='http://127.0.0.1:8787')
    path='/api/practice'
    headers={'X-Practice':'1','Origin':'http://127.0.0.1:8787','Idempotency-Key':str(uuid.uuid4())}
    data={'id':'0-0','step':0,'action':'Spin'}
    assert api.post(path,headers={**headers,'Origin':'https://example.invalid'},data=data).status==403
    before=api.get(path,headers=headers).json()['available']
    first=api.post(path,headers=headers,data=data).json()
    assert first==api.post(path,headers=headers,data=data).json()
    assert first['available']==before-100+first['gross']
    print('Replay and origin checks passed')

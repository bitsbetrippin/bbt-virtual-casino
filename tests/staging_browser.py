"""Intercept a reserved .invalid origin. No calls to Cloudflare or BBT."""
from pathlib import Path
from subprocess import Popen, PIPE
from urllib.parse import urlsplit
import json, os
from playwright.sync_api import sync_playwright, expect

root = Path('public').resolve()
origin = 'https://stage.invalid'
with Popen(['node','tests/staging-bridge.js'],stdin=PIPE,stdout=PIPE,text=True) as bridge, sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    try:
        for who,width in [('a',390),('b',1440)]:
            page=browser.new_page(viewport={'width':width,'height':860})
            page.set_default_timeout(7000)
            def intercept(route):
                req=route.request
                if not req.url.startswith(origin+'/'):
                    return route.abort()
                path=urlsplit(req.url).path
                if path.startswith('/api/'):
                    headers={k:v for k,v in req.headers.items() if k in ('origin','x-player','x-casino','idempotency-key')}
                    bridge.stdin.write(json.dumps(dict(path=path,who=who,body=req.post_data_json,headers=headers))+'\n')
                    bridge.stdin.flush()
                    reply=json.loads(bridge.stdout.readline())
                    return route.fulfill(status=reply['status'],body=reply['body'],content_type='application/json')
                file=(root/(path.lstrip('/') or 'index.html')).resolve()
                if root in file.parents and file.is_file():
                    return route.fulfill(path=file)
                route.fulfill(status=404)
            page.route('**/*',intercept)
            page.goto(origin)
            def click(name):
                page.get_by_role('button',name=name,exact=True).click()
            click('Join Casino')
            assert page.locator('#secret').count()==0
            page.locator('#alias').fill('Tester '+who)
            click('Create player')
            expect(page.locator('#player')).to_have_text('Tester '+who)
            click('All 21 stations')
            page.locator('li button').nth(15).click()
            expect(page.locator('#balance')).to_have_text('5,000.00 bbtUSD')
            click('Deal')
            expect(page.locator('#balance')).to_have_text('4,999.00 bbtUSD')
            page.reload()
            click('Resume Jacks or Better')
            click('Draw')
            expect(page.locator('.piece.card')).to_have_count(5)
            print(width,'verified profile registration, wallet and hand recovery')
            page.close()
    finally:
        browser.close()
        bridge.stdin.close()

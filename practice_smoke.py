"""Run against a disposable local practice server. Uses fictional credits."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (1440,390):
        page = browser.new_page(viewport={'width':width,'height':820})
        page.set_default_timeout(5000)
        page.goto('http://127.0.0.1:8787')
        page.locator('header button:last-child').click()
        page.locator('#spin').click()
        page.wait_for_function("!document.querySelector('#spin').disabled")
        balance = page.locator('#balance').inner_text()
        print(width, balance, page.locator('#message').inner_text())
        page.reload()
        page.locator('header button:last-child').click()
        page.wait_for_function("!document.querySelector('#spin').disabled")
        assert page.locator('#balance').inner_text() == balance
        page.close()
    browser.close()
    api = p.request.new_context(base_url='http://127.0.0.1:8787')
    import uuid
    headers = {'X-Practice':'1','Origin':'http://127.0.0.1:8787','Idempotency-Key':str(uuid.uuid4())}
    path = '/api/practice'
    assert api.post(path,headers={**headers,'Origin':'https://example.invalid'}).status == 403
    before = api.get(path,headers=headers).json()['available']
    first = api.post(path,headers=headers).json()
    assert first == api.post(path,headers=headers).json()
    assert first['available'] == before - 100 + first['gross']
    print('Foreign origin denied, replay settled once')

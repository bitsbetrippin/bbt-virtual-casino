from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 390):
        page = browser.new_page(viewport={"width": width, "height": 860})
        page.goto("http://127.0.0.1:8281")
        assert page.locator("img").evaluate("i=>i.naturalWidth") == 1672
        page.locator("#all").click()
        assert page.locator("li").count() == 19
        page.keyboard.press("Escape")
        assert page.locator(".pin").count() == 12
        for pin in page.locator(".pin").all():
            pin.click()
            assert page.locator("dialog").is_visible()
            page.keyboard.press("Escape")
        page.close()
    browser.close()

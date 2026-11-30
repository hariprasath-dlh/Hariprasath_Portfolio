from playwright.sync_api import sync_playwright, expect

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome')
    for width, height in [(1440, 900), (390, 844), (820, 1180)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 1000)
        page.goto('http://127.0.0.1:5188')
        page.locator('.unlock').click()
        page.locator('[data-app=skills]').first.click()
        library = page.locator('.skills-library')
        expect(library.get_by_role('heading')).to_have_text('SKILLS')
        for button, count in zip(library.get_by_role('button').all(), [5, 4, 2, 1, 4, 3], strict=True):
            button.click()
            expect(library.get_by_role('listitem')).to_have_count(count)
            assert library.locator('img').evaluate_all('imgs => Promise.all(imgs.map(i=>i.decode())).then(()=>imgs.every(i=>i.naturalWidth))')
        assert library.evaluate('e=>e.scrollWidth<=e.clientWidth')
        if width == 1440:
            page.get_by_role('button', name='Notifications').click()
            expect(page.locator('#desktop-notifications')).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('#desktop-notifications')).to_be_hidden()
        page.close()
        print(width, 'Skills passed')
    browser.close()

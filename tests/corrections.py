import json
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome")
    page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    page.goto("http://127.0.0.1:5188")
    def unlock(): page.locator(".unlock").click()
    def click(name): page.get_by_role("button",name=name,exact=True).click()
    def layout(): return page.evaluate("JSON.parse(localStorage.getItem('hariprasath-layouts')).state.layouts.desktop")
    def drag(selector,x,y):
        box=page.locator(selector).bounding_box()
        page.mouse.move(box["x"]+10,box["y"]+10)
        page.mouse.down();page.mouse.move(x,y,steps=8);page.mouse.up()
    unlock()
    for widget,x,y in [('clock',530,170),('calendar',620,370)]:
        drag('[data-widget='+widget+']',x,y)
    click('Next month')
    positions=layout()['widgets']
    assert set(positions)=={'calendar','clock'}
    click('Layout options');click('Lock layout')
    drag('.analog',940,510)
    assert layout()['widgets']==positions
    page.reload();unlock()
    assert abs(page.locator('.analog').bounding_box()['x']-520)<2
    click('Layout options');click('Unlock layout');click('Layout options')
    with page.expect_download() as d: click('Export JSON')
    with open(d.value.path()) as file: assert json.load(file)['layout']['widgets']==positions
    click('Reset layout')
    assert layout()['widgets']=={}
    for id in ['works','music']: page.locator('.mac-dock [data-app='+id+']').click()
    win=page.locator('[data-window-id=music]')
    initial=win.bounding_box()
    win.get_by_label('Maximize window',exact=True).click()
    win.get_by_label('Restore size window',exact=True).click()
    assert win.bounding_box()==initial
    win.get_by_label('Minimize window',exact=True).click()
    click('Close My Music')
    expect(win).to_have_count(0)
    expect(page.locator('.mac-dock [data-app=music]')).to_have_count(1)
    expect(page.locator('.mac-dock [data-app=music]')).not_to_have_attribute('data-window','running')
    page.locator('[data-window-id=works]').get_by_label('Close window',exact=True).click()
    page.locator('.free-board [data-app=skills]').click()
    click('Close Skills')
    assert 'skills' in layout()['recent']
    click('Recent apps');expect(page.get_by_text('No open applications')).to_be_visible()
    print('Widget drag, persistence, locking, export/reset, window controls and Dock closing passed')
    browser.close()

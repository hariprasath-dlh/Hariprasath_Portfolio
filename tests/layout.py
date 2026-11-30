"""Run against the development preview to exercise layout export and window-manager contracts."""
import json
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5188"
key = "hariprasath-layouts"


def unlock(page):
    page.locator(".unlock").click()
    page.locator(".layout-tools").wait_for()
    page.wait_for_timeout(380)


def options(page):
    page.get_by_role("button", name="Layout options", exact=True).click()


def click(page, name):
    page.get_by_role("button", name=name, exact=True).click()


def saved(page, device):
    return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).state.layouts",key)[device]


def drag(page, locator, x, y, hold=False):
    box = locator.bounding_box()
    page.mouse.move(box["x"]+box["width"]/2,box["y"]+15)
    page.mouse.down()
    if hold:
        page.wait_for_timeout(520)
    page.mouse.move(x,y,steps=8)
    page.mouse.up()
    page.wait_for_timeout(160)


def desktop(page):
    page.goto(url)
    page.evaluate("(key)=>localStorage.setItem(key,'{broken')",key)
    page.reload()
    unlock(page)
    page.evaluate("window.launches=0;window.addEventListener('portfolio:open-application',()=>window.launches++)")
    icon=page.locator('.free-board [data-app=skills]')
    drag(page,icon,470,310)
    first=saved(page,'desktop')['points']['skills']
    assert 0<first['x']<1 and page.evaluate("launches")==0
    icon.click(button="right")
    click(page,"Pin to Dock")
    click(page,"Earlier in Dock")
    click(page,"Close panel")
    assert saved(page,'desktop')['pins'][-2]=='skills'
    options(page)
    with page.expect_download() as download:
        click(page,"Export JSON")
    bundle=json.loads(Path(download.value.path()).read_text())
    assert bundle['device']=='desktop' and len(bundle['layout']['points'])==13
    click(page,"Lock layout")
    drag(page,icon,680,420)
    assert saved(page,'desktop')['points']['skills']==first
    page.reload()
    unlock(page)
    assert saved(page,'desktop')['locked']
    options(page)
    click(page,"Unlock layout")
    click(page,"Recent apps")
    expect(page.get_by_text("No open applications")).to_be_visible()
    page.keyboard.press("Escape")
    page.keyboard.press("Alt+Shift+M")
    expect(page.get_by_role("dialog",name="Mission Control")).to_be_visible()
    page.keyboard.press("Escape")
    # Confirm real window-manager callbacks independently of unfinished launch requests.
    page.evaluate("""async () => {
      const entry=performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname==='/src/state/layout.ts');
      window.layoutStore=(await import(entry.name)).useLayout;
      for(const id of ['contact','resume','experiences','toolkit','contact']) layoutStore.getState().opened('desktop',id);
      layoutStore.getState().minimize('contact');
    }""")
    assert saved(page,'desktop')['recent']==['contact','toolkit','experiences']
    expect(page.locator('.mac-dock [data-app=contact]')).to_have_attribute('data-window','minimized')
    click(page,"Recent apps")
    page.locator('.window-cards article button').filter(has_text='Contact Me').click()
    assert page.evaluate("layoutStore.getState().active")=='contact'
    deskdock=page.locator('.mac-dock [data-app=contact]')
    deskdock.hover()
    assert deskdock.evaluate("e=>parseFloat(e.style.getPropertyValue('--zoom'))")>1
    deskdock.click(button="right")
    click(page,"Pin to Dock")
    click(page,"Close panel")
    assert 'contact' not in saved(page,'desktop')['recent']
    options(page)
    click(page,"Reset layout")
    assert not saved(page,'desktop')['points']
    print("Desktop dragging, locking, export, Dock and lifecycle contracts passed",flush=True)


def handheld(page,device):
    page.goto(url)
    unlock(page)
    id='skills'
    icon=page.locator(f'.home-page:not([inert]) [data-app={id}]')
    box=icon.bounding_box()
    page.mouse.move(box['x']+20,box['y']+15)
    page.mouse.down()
    page.wait_for_timeout(550)
    expect(page.get_by_role("button", name="Done",exact=True)).to_be_visible()
    page.mouse.move(page.viewport_size['width']-5,box['y']+20,steps=6)
    page.wait_for_timeout(850)
    expect(page.locator('.page-view')).to_have_attribute('data-page','1')
    cell=page.locator('.home-page:not([inert]) [data-slot="3"]').bounding_box()
    page.mouse.move(cell['x']+20,cell['y']+20,steps=5)
    page.mouse.up()
    page.wait_for_timeout(200)
    assert saved(page,device)['cells'][id]=={'page':1,'slot':3}
    click(page,"Done")
    click(page,"Page 1")
    page.locator('.page-view').focus()
    page.keyboard.press("ArrowRight")
    expect(page.locator('.page-view')).to_have_attribute("data-page","1")
    page.wait_for_timeout(300)
    page.mouse.move(50,240);page.mouse.down();page.mouse.move(220,240,steps=8);page.mouse.up()
    expect(page.locator('.page-view')).to_have_attribute("data-page","0")
    options(page)
    page.get_by_label("Application",exact=True).select_option(id)
    click(page,"Pin to Dock")
    if device=='mobile':
        expect(page.get_by_role('status').filter(has_text='Dock is full')).to_be_visible()
        page.get_by_label("Application",exact=True).select_option('terminal')
        click(page,"Remove from Dock")
        page.get_by_label("Application",exact=True).select_option(id)
        click(page,"Pin to Dock")
    click(page,"Earlier in Dock")
    click(page,"Close panel")
    assert id in saved(page,device)['pins']
    click(page,"Recent Apps")
    expect(page.get_by_role("dialog",name="App Switcher")).to_be_visible()
    click(page,"Home")
    page.reload()
    unlock(page)
    assert id in saved(page,device)['pins']
    print(device,"long press, cross-page drag, paging, Dock and switcher passed",flush=True)


with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome")
    for device,w,h in [('desktop',1440,900),('mobile',390,844),('tablet',820,1180)]:
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=device!='desktop')
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        if device=='desktop': desktop(page)
        else: handheld(page,device)
        assert not errors,errors
        page.close()
    browser.close()


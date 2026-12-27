from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1240,'height':850})
    page.clock.install()
    page.goto(Path('index.html').resolve().as_uri())
    get=lambda id:page.locator('#'+id).inner_text()
    assert get('time')=='30s'
    page.click('nav button')
    page.keyboard.press('Backspace')
    page.clock.fast_forward(2000)
    assert get('time')=='15s'
    page.keyboard.type('thx')
    page.keyboard.press('Backspace')
    page.keyboard.type('e morning light falls across')
    page.clock.fast_forward(6000)
    page.screenshot(path='typing.png')
    page.clock.fast_forward(10000)
    assert get('speed')=='24' and get('accuracy')=='97%'
    page.screenshot(path='results.png')
    page.reload()
    assert '24 WPM' in get('history')
    page.click('nav button:last-child')
    page.keyboard.type('x'*450)
    assert get('accuracy')=='0%' and page.eval_on_selector('main','m=>m.scrollTop')>0
    page.click('#reset')
    assert get('time')=='60s' and get('accuracy')=='100%'
    page.on('dialog',lambda d:d.accept())
    page.click('#clear')
    page.evaluate("localStorage.setItem('keyflow-v1','{')")
    page.reload()
    assert get('warning') and 'Finish' in get('history')
    page.set_viewport_size({'width':360,'height':740})
    assert page.evaluate('document.body.scrollWidth<=360')
    print('Passed')

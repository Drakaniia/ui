import time
from playwright.sync_api import sync_playwright
from PIL import Image
import io

def analyze(img_bytes, label):
    im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    w, h = im.size
    px = im.load()
    white = 0
    total = 0
    step = 16
    for y in range(0, h, step):
        for x in range(0, w, step):
            total += 1
            r, g, b = px[x, y]
            if r > 235 and g > 235 and b > 235:
                white += 1
    # bottom edge average
    def c(x, y):
        return px[x, y]
    bottom = c(w // 2, h - 6)
    print(f"{label:>7} bottom_mid={bottom} white_ratio={white/total:.2f}")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(15000)
    page.goto("http://localhost:3000", wait_until="domcontentloaded")
    page.wait_for_timeout(2500)

    print("scrollHeight:", page.evaluate("document.documentElement.scrollHeight"))
    print("viewport height:", page.evaluate("window.innerHeight"))

    # scroll to bottom to test the tall-page case
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")

    print("initial class:", repr(page.evaluate("document.documentElement.className")))
    btn = page.locator("button:has(span.sr-only)", has_text="Theme Toggle").first

    t0 = time.time()
    btn.click()
    for target in [200, 500, 900, 1300, 1600, 2000]:
        elapsed = (time.time() - t0) * 1000
        if target > elapsed:
            page.wait_for_timeout(target - elapsed)
        analyze(page.screenshot(), f"{target}ms")

    browser.close()

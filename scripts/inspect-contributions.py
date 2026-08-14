from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.goto("http://localhost:3000/", wait_until="networkidle")
    page.locator("#contributions").scroll_into_view_if_needed()
    page.wait_for_timeout(800)
    page.locator("#contributions").screenshot(path="/tmp/contributions.png")
    page.screenshot(path="/tmp/contributions-full.png")

    # Measure line/border widths in the section
    info = page.evaluate("""() => {
      const section = document.getElementById('contributions');
      const out = [];
      const pick = (el, label) => {
        if (!el) return;
        const cs = getComputedStyle(el);
        out.push({
          label,
          borderTop: cs.borderTopWidth,
          borderBottom: cs.borderBottomWidth,
          borderLeft: cs.borderLeftWidth,
          borderLeftStyle: cs.borderLeftStyle,
          borderTopStyle: cs.borderTopStyle,
        });
      };
      // row items
      section.querySelectorAll('li').forEach((li, i) => pick(li, 'li row ' + i));
      // dashed vertical border inside first row
      const dashed = section.querySelector('li .border-l');
      pick(dashed, 'dashed vertical');
      // icon tile
      const tile = section.querySelector('[data-slot="icon-tile"]');
      if (tile) {
        const cs = getComputedStyle(tile);
        out.push({ label: 'icon-tile', borderTop: cs.borderTopWidth, borderLeft: cs.borderLeftWidth, boxShadow: cs.boxShadow.slice(0, 120) });
      }
      // screen lines
      const sc = getComputedStyle(section, '::before');
      out.push({ label: 'section ::before (top line)', height: sc.height, background: sc.backgroundColor });
      return out;
    }""")
    for row in info:
        print(row)
    browser.close()

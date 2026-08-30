from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    
    # Test Holy Grail page (has 7 screenshots)
    page.goto("http://localhost:3000/projects/holy-grail")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(2000)  # Wait for images to load
    
    # Scroll to the App Preview section
    page.evaluate("window.scrollTo(0, document.body.scrollHeight / 2)")
    page.wait_for_timeout(1000)
    
    # Take full page screenshot
    page.screenshot(path="/tmp/holy-grail-gallery.png", full_page=True)
    print("Screenshot saved: /tmp/holy-grail-gallery.png")
    
    # Check if gallery section exists
    gallery_heading = page.locator("h3:text('App Preview')")
    if gallery_heading.count() > 0:
        print("✅ App Preview section found!")
        
        # Scroll to it
        gallery_heading.scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        
        # Take screenshot of just the gallery area
        page.screenshot(path="/tmp/holy-grail-gallery-section.png")
        print("Gallery section screenshot saved: /tmp/holy-grail-gallery-section.png")
        
        # Check for carousel dots
        dots = page.locator("[aria-label^='Go to screenshot']")
        print(f"✅ Found {dots.count()} carousel dots")
        
        # Check for carousel arrows
        arrows = page.locator("[aria-label='Next screenshot']")
        print(f"✅ Found {arrows.count()} next arrow(s)")
        
        # Try clicking a screenshot to open lightbox
        first_screenshot = page.locator("button[aria-label*='screenshot']").first
        if first_screenshot.count() > 0:
            first_screenshot.click()
            page.wait_for_timeout(500)
            
            # Check if lightbox opened
            lightbox_close = page.locator("[aria-label='Close lightbox']")
            if lightbox_close.count() > 0:
                print("✅ Lightbox opened successfully!")
                page.screenshot(path="/tmp/holy-grail-lightbox.png")
                print("Lightbox screenshot saved: /tmp/holy-grail-lightbox.png")
                
                # Check for lightbox navigation
                prev_btn = page.locator("[aria-label='Previous screenshot']")
                next_btn = page.locator("[aria-label='Next screenshot']")
                print(f"✅ Lightbox has {prev_btn.count()} prev and {next_btn.count()} next buttons")
                
                # Close lightbox
                lightbox_close.click()
                page.wait_for_timeout(300)
                print("✅ Lightbox closed")
            else:
                print("❌ Lightbox did not open")
        else:
            print("❌ No clickable screenshots found")
    else:
        print("❌ App Preview section not found")
        # Take screenshot to debug
        page.screenshot(path="/tmp/holy-grail-debug.png", full_page=True)
        print("Debug screenshot saved: /tmp/holy-grail-debug.png")
    
    browser.close()

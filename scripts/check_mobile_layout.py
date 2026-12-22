"""Render each journal article and Portals at phone widths; fail on layout regressions.

Tests the checked-out site, not its CDN or third-party embeds. Local image
dimensions and CSS are real; external network requests are deliberately blocked.
Run: python -m playwright install chromium && python scripts/check_mobile_layout.py
"""
from pathlib import Path
from urllib.parse import unquote, urlparse
import asyncio
import mimetypes
import os

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
PHONE_WIDTHS = (320, 390, 430)
ORIGIN = "https://mobile-check.invalid"
CHECK = """(width) => {
 const issues = [];
 const viewport = document.documentElement.clientWidth;
 if (Math.abs(viewport - width) > 2) issues.push('viewport '+viewport+'px (expected '+width+')');
 const extent = document.documentElement.scrollWidth;
 if (extent > width + 3) issues.push('horizontal overflow: '+extent+'px at '+width+'px');
 for (const image of document.images) {
   const bounds = image.getBoundingClientRect();
   const style = getComputedStyle(image);
   if (bounds.width < 2 || bounds.height < 2 || style.visibility === 'hidden'
       || image.closest('[hidden], dialog:not([open])')) continue;
   const src = image.getAttribute('src') || '';
   // A deliberate cover/contain crop is not stretching. Verify default fill.
   if (image.naturalWidth && image.naturalHeight && style.objectFit === 'fill') {
     const ratio = bounds.width / bounds.height / (image.naturalWidth / image.naturalHeight);
     if (Math.abs(ratio - 1) > .08) issues.push('stretched image: '+src+' ('+
         Math.round(bounds.width)+'x'+Math.round(bounds.height)+' rendered; '+
         image.naturalWidth+'x'+image.naturalHeight+' original)');
   }
 }
 return issues;
}"""


async def serve_local(route):
    """Keep the test reproducible and avoid contacting external services."""
    url = urlparse(route.request.url)
    if url.netloc != "mobile-check.invalid" or route.request.resource_type == "media":
        return await route.abort()
    path = (ROOT / unquote(url.path.lstrip("/"))).resolve()
    if not path.is_relative_to(ROOT):
        return await route.abort()
    if path.is_dir():
        path /= "index.html"
    if not path.is_file():
        return await route.fulfill(status=404, body="Not found")
    return await route.fulfill(
        path=str(path), content_type=mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    )


async def main():
    articles = sorted((ROOT / "journal").rglob("index.html"))
    articles.append(ROOT / "portals" / "index.html")
    assert len(articles) > 1, "No journal pages were discovered"
    errors = []
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            headless=True, executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or None
        )
        semaphore = asyncio.Semaphore(4)

        async def check(article):
            name = article.parent.relative_to(ROOT).as_posix()
            async with semaphore:
                context = await browser.new_context(
                    viewport={"width": 390, "height": 844},
                    is_mobile=True, has_touch=True, device_scale_factor=1,
                )
                await context.route("**/*", serve_local)
                page = await context.new_page()
                try:
                    response = await page.goto(
                        f"{ORIGIN}/{name}/", wait_until="domcontentloaded", timeout=20_000
                    )
                    if response is None or response.status != 200:
                        raise RuntimeError("article did not load")
                    await page.evaluate(
                        "document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')"
                    )
                    await page.wait_for_load_state("load", timeout=20_000)
                    await page.evaluate("document.fonts.ready")
                    for width in PHONE_WIDTHS:
                        await page.set_viewport_size({"width": width, "height": 844})
                        await page.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
                        for issue in await page.evaluate(CHECK, width):
                            errors.append(f"{name} @ {width}px: {issue}")
                except Exception as exc:
                    errors.append(f"{name}: {exc}")
                finally:
                    await context.close()

        await asyncio.gather(*(check(article) for article in articles))
        await browser.close()

    if errors:
        print("\n".join(sorted(errors)))
        raise SystemExit(f"Mobile layout failed: {len(errors)} issue(s).")
    print(f"PASS: {len(articles)} journal / Portals pages × {len(PHONE_WIDTHS)} phone widths; no horizontal overflow or stretched visible images.")


if __name__ == "__main__":
    asyncio.run(main())

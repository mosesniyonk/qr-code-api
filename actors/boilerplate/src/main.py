"""
Apify Actor — Python boilerplate.

Replace the logic inside `main()` with your own scraping / data-processing code.
The Actor reads its input via `Actor.get_input()`, processes it, and pushes results
to the default dataset with `Actor.push_data()`.
"""

import asyncio
import logging

from apify import Actor

logger = logging.getLogger(__name__)


async def process_url(url: str, max_items: int, item_count: list[int]) -> dict | None:
    """
    Process a single URL and return a result dict, or None if the limit was reached.
    Replace this stub with real scraping / API / processing logic.
    """
    if max_items > 0 and item_count[0] >= max_items:
        return None

    # ── Your logic here ───────────────────────────────────────────────────────
    result = {
        "url": url,
        "title": f"Example title for {url}",
        "data": {},
    }
    # ─────────────────────────────────────────────────────────────────────────

    item_count[0] += 1
    return result


async def main() -> None:
    async with Actor:
        # ── Read input ────────────────────────────────────────────────────────
        actor_input = await Actor.get_input() or {}

        start_urls: list[dict] = actor_input.get("startUrls", [])
        max_items: int = actor_input.get("maxItems", 0)
        proxy_config: dict = actor_input.get("proxyConfiguration", {})

        if not start_urls:
            Actor.log.warning("No startUrls provided — nothing to do.")
            return

        # ── Optional: configure proxy ─────────────────────────────────────────
        proxy_configuration = await Actor.create_proxy_configuration(
            actor_proxy_input=proxy_config,
        ) if proxy_config else None

        Actor.log.info(
            "Starting Actor — %d URL(s) | max_items=%s | proxy=%s",
            len(start_urls),
            max_items or "unlimited",
            "enabled" if proxy_configuration else "disabled",
        )

        item_count = [0]  # mutable counter shared across coroutines

        for entry in start_urls:
            url = entry.get("url") or entry if isinstance(entry, str) else None
            if not url:
                Actor.log.warning("Skipping invalid entry: %s", entry)
                continue

            result = await process_url(url, max_items, item_count)

            if result is None:
                Actor.log.info("Reached max_items limit (%d). Stopping.", max_items)
                break

            await Actor.push_data(result)
            Actor.log.info("Saved result for: %s", url)

        Actor.log.info("Actor finished — %d item(s) saved.", item_count[0])


if __name__ == "__main__":
    asyncio.run(main())

const puppeteer = require('puppeteer');

async function scrapeOpenLibrary(query) {
  const url = `https://openlibrary.org/search?q=${encodeURIComponent(query)}`;
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
  );

  await page.goto(url, { waitUntil: 'domcontentloaded' });

  // Wait for the main search result items to load
  await page.waitForSelector('.searchResultItem', { timeout: 10000 });

  const results = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.searchResultItem')).slice(0, 5);

    return items.map(item => {
      const title = item.querySelector('h3 > a')?.textContent.trim();

      // Get all author <a> tags based on href
      const authorElements = Array.from(item.querySelectorAll('a'))
        .filter(a => a.getAttribute('href')?.startsWith('/authors/'));

      // Extract text and join into a single string
      const authors = authorElements.map(a => a.textContent.trim()).join(', ');

      const link = item.querySelector('h3 > a')?.getAttribute('href');

      return {
        title,
        author: authors,
        link: link ? `https://openlibrary.org${link}` : null
      };
    });
  });

  await browser.close();
  return results;
}

// Example usage
(async () => {
  const query = 'Clean Code';
  const results = await scrapeOpenLibrary(query);
  console.log(results);
})();

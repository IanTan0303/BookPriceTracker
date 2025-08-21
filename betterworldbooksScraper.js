const puppeteer = require('puppeteer');

module.exports = async function scrapeBetterWorldBooks(query) {
  const url = `https://www.betterworldbooks.com/search/results?q=${encodeURIComponent(query)}`;

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
  );

  await page.goto(url, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.grid-book');

  const books = await page.evaluate(() => {
    const results = [];
    const items = document.querySelectorAll('.grid-book');

    items.forEach(item => {
      const title = item.querySelector('.grid-book-title a')?.innerText.trim() || '';
      const author = item.querySelector('.grid-book-author a')?.innerText.trim() || '';
      const rawPrice = item.querySelector('.grid-book-price')?.innerText.trim() || 'N/A';

      // Remove $ or US$ and keep only the number
      const price = rawPrice.replace(/^\$|US\$|[^0-9.]/g, '').trim();

      results.push({ title, author, price });
    });

    return results;
  });

  const cleanedBooks = books.map(book => ({
    ...book,
    source: 'Better World Books'
  }));

  await browser.close();
  return cleanedBooks;
};

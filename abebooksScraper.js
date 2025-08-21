const puppeteer = require('puppeteer');

module.exports = async function scrapeAbeBooks(query, searchType) {
  const baseUrl = 'https://www.abebooks.com/servlet/SearchResults?';
  const param = searchType === '2' ? `isbn=${encodeURIComponent(query)}` : `kn=${encodeURIComponent(query)}`;
  const url = baseUrl + param;

  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: null
  });

  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.result-detail');

  const books = await page.evaluate(() => {
    const results = [];
    const listings = document.querySelectorAll('.result-detail');

    listings.forEach(listing => {
      const titleEl = listing.querySelector('h2.title a span');
      const authorEl = listing.querySelector('p.author a strong');
      const priceEl = listing.closest('.cf')?.querySelector('.item-price');

      results.push({
        title: titleEl?.innerText.trim() || '',
        author: authorEl?.innerText.trim() || '',
        price: (priceEl?.innerText.replace(/US\$|\$/g, '').trim()) || ''
      });
    });

    return results;
  });

  const cleanedBooks = books.map(book => ({
    ...book,
    source: 'AbeBooks'
  }));

  await browser.close();
  return cleanedBooks;
};

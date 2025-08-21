const fs = require('fs');
const path = require('path');
const readline = require('readline');

const scrapeAbeBooks = require('./abebooksScraper');
const scrapeBetterWorldBooks = require('./betterworldbooksScraper');

const resultsDir = path.join(__dirname, 'results');
if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir);

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise(resolve => rl.question(query, answer => {
    rl.close();
    resolve(answer);
  }));
}

function toCSV(data) {
  const headers = ['Title', 'Author', 'Price', 'Source'];
  const escapeCSV = (text) =>
    typeof text === 'string' ? `"${text.replace(/"/g, '""')}"` : '""';

  const rows = data.map(row =>
    headers.map(h => escapeCSV(row[h.toLowerCase()])).join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

(async () => {
  const searchType = await askQuestion('Search by (1) Title/Author or (2) ISBN? Enter 1 or 2: ');
  if (searchType !== '1' && searchType !== '2') {
    console.log('❌ Invalid selection.');
    return;
  }

  const sortByPrice = await askQuestion('Sort results by price? (y/n): ');
  if (sortByPrice.toLowerCase() !== 'y' && sortByPrice.toLowerCase() !== 'n') {
    console.log('❌ Invalid selection.');
    return;
  }

  const query = await askQuestion('Enter search query: ');

  console.log('\n🔍 Scraping AbeBooks...');
  const abebooksResults = await scrapeAbeBooks(query, searchType);

  console.log('🔍 Scraping Better World Books...');
  const bwbResults = await scrapeBetterWorldBooks(query);

  const allBooks = [...abebooksResults, ...bwbResults];
  console.log(`\n✅ Total combined results: ${allBooks.length}`);

  // Filter out books with no valid numeric price
  const booksWithNumericPrice = allBooks
    .filter(book => !isNaN(parseFloat(book.price)))
    .map(book => ({
      ...book,
      numericPrice: parseFloat(book.price)
    }));

  const booksWithInvalidPrice = allBooks.filter(book => isNaN(parseFloat(book.price)));

  if (sortByPrice.toLowerCase() === 'y') {
    booksWithNumericPrice.sort((a, b) => a.numericPrice - b.numericPrice);
  }

  // Combine sorted + invalid entries (put invalid ones at the end)
  const sortedBooks = [...booksWithNumericPrice, ...booksWithInvalidPrice];

  if (sortedBooks.length > 0) {
    const csvData = toCSV(sortedBooks);
    const fileName = query + ` ${Date.now()}.csv`;
    const filePath = path.join(resultsDir, fileName);
    fs.writeFileSync(filePath, csvData, 'utf8');
    console.log(`📄 Combined CSV saved to: ${filePath}`);
  } else {
    console.log('⚠️ No data found to save.');
  }
})();

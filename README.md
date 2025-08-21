# Book Price Tracker
A Node.js project that scrapes book listings from AbeBooks and Better World Books, allowing users to:
- Search by title/author or ISBN
- Extract title, author and price
- Save results in a combined CSV file
- Sort results by price
- Outputs results to results/combined_results.csv

## Requirements
Node.js v18 or newer (tested with v22)
npm (comes with Node.js)
Puppeteer: used to launch a headless Chromium browser and scrape data

## Installation & Execution
```bash
# Install dependencies, including puppeteer, fs and path
npm install
# Run index.js
node index.js
```

## Usage
You will be prompted to:
- Choose search type (Title/Author or ISBN)
- Enter your search query
- Choose whether to sort results by price
After completion, results are saved to results/combined_results_<timestamp>.csv

## Notes
- This project is for educational purposes only. Respect the terms of service of the websites you scrape.
- Only the first page of results (30 max) is currently supported.
- Shipping costs are not included (AbeBooks supports them, but Better World Books does not).

## Future Improvements
- Add support for more sources (e.g. Amazon, Bookshop.org)
- Extract shipping costs and compute total cost
- Save results in JSON as well as CSV
- Improve CLI with menus (e.g. inquirer.js)
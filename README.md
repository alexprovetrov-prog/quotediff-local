# QuoteDiff Local

A dependency-free, local-first browser tool for comparing supplier price lists. Identify added, removed, changed and unchanged SKUs, filter results, and export CSV. Files stay in the browser; there is no server upload or analytics.

## Run

Requires Node.js 20+ for tests and Python 3 for the local web server.

~~~sh
npm test
npm start
~~~

Open http://127.0.0.1:8080 and select **Пример** for a demo, or load two CSV files. The server binds to localhost. Browser modules require HTTP rather than opening index.html directly.

## Input

Use headers `sku,name,price`; SKU and price are required. Russian headers `артикул,название,цена` also work. Comma, semicolon and tab delimiters, quoted fields, BOM and decimal commas are supported. Prices must be non-negative, with at most two decimal places, in the same currency in both files. SKUs match case-insensitively; duplicates and invalid prices are rejected. Example data is in `examples/`.

Exports use UTF-8 CSV. Text cells that may be interpreted as spreadsheet formulas are prefixed with an apostrophe. Export includes all rows regardless of the selected filter. No currency conversion is performed.

## Development

Core logic is in `src/compare.mjs`; UI code is in `src/app.mjs`. Run `npm test`. Contributions are welcome through focused issues and pull requests with tests. Never include real supplier or customer data in an issue.

## License

MIT. See [LICENSE](LICENSE).

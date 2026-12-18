# Bangladesh Voter Database

## About

A static, browser-based voter search web app for Bangladesh. It lets a user
search voter records by name, father's name, mother's name, date of birth,
birth year, voter number, district, upazila, union and ward.

## How it works

- `index.html` — the single-page site (UI, styles and app logic)
- `districts.js` — the district list with each district's data location
- `script_1_meta.js` / `script_2_sample.js` / `meta-feni.js` / `sample-feni.js` —
  metadata and samples for the locally hosted districts
- `script_3_search-core.js` — the search engine (index-based, chunked records)
- `data/` — chunked voter data files (`c*.js`, `d*.js`, `i*.js`, `v*.js`, `y*.js`)

Data for other districts is loaded from separate database repositories,
each configured in `districts.js`.

## License

Proprietary. All rights reserved. See [LICENSE](LICENSE) for details.

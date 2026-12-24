# Voter Search Bangladesh - Setup Guide

## Cloudflare
- Project: voter-search-bd
- Workers Script: voter-search-api
- D1 Database ID: ab58cc8d-fd26-40cd-a110-5a33727f4f21
- Custom Domain: www.votersearch.cv → voter-search-bd-2yq.pages.dev
- API Endpoint: https://voter-search-api.dark96.workers.dev
- Admin Path: /x-adm-7k2m9q4w | Password: myStrongPass123

## GitHub (gh-pages)
- Repo: alihamal112233-lab/Bangladesh-votar-gov
- Branch: gh-pages
- Critical Files: districts.js, config.js, index.html, wallet.js, script_*.js, og.png
- Data Proxy Base: https://votar-gov-bd.dark96.workers.dev/d/

## Data Sources
- GitHub Org: facebookfack700-crypto
- 16 Voter Database Repos: Bangladesh-voter-database-1 through 16
- Key Repos: -3 (cumilla/debidwar + mymensingh7), -11 (narayanganj4)

## Admin Panel
- Login: https://votar-gov-bd.dark96.workers.dev/x-adm-7k2m9q4w
- API: https://voter-search-api.dark96.workers.dev

## Renewal Steps (if site deleted)
1. Create new Cloudflare project: voter-search-bd
2. Set up Worker: voter-search-api with D1 DB ab58cc8d-fd26-40cd-a110-5a33727f4f21
3. Configure CNAME: www.votersearch.cv → voter-search-bd-2yq.pages.dev
4. Clone GitHub repo, restore districts.js + config.js from backup
5. Clone voter-database repos from GitHub
6. Re-upload bundles to Cloudflare Pages
7. Deploy and verify HTTPS
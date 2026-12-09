# EA Suys Structural Tools Web

Public GitHub Pages frontend for `https://structural.easuys.com/`.

The calculation logic is not stored in this repository. The frontend calls the
private Cloudflare Worker API:

`https://easuys-structural-tools-api.yellow-violet-f185.workers.dev`

DNS target for GoDaddy:

- Type: `CNAME`
- Host: `structural`
- Points to: `easuys.github.io`

The `CNAME` file maps this GitHub Pages project to `structural.easuys.com`.

## Project enquiries

The result panel offers a plain e-mail link (owner decision of 09/12/2026). The link opens a draft in the
visitor's own mail program with the tool and the result summary filled in. There is no enquiry form and no
human-verification widget: the page sends nothing but calculation inputs to the API.

© EA Suys BV. Alle rechten voorbehouden. All rights reserved.

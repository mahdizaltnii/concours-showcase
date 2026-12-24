# concours-showcase

A website in Arabic and French that lists the public concours open in Tunisia: the deadline, the posts, how to apply and the official notice.

The site is not official. The notice published by the organisation is the only reference.

## Run it on your computer

You need Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

Then open <http://localhost:4321/concours-showcase/>. The French version is at `/concours-showcase/fr/`.

| Command | What it does |
| --- | --- |
| `npm test` | Tests the deadline rules and the daily search |
| `npm run check` | Checks the code types |
| `npm run build` | Checks every concours file and builds the site in `dist/` |

## Add a concours

Each concours is one file in `src/data/concours/`. Copy an existing file, give it a new name and change the values. The file name becomes the page address.

- `status`: `draft` hides the concours and `published` shows it. New concours start as `draft` until they are approved.
- `closes`: the last day to apply, as `YYYY-MM-DD`. The concours leaves the list the next day.
- `levels`: leave it empty when no source states the diploma. The site then tells people to check the notice.
- `apply.paper`: `now` when the file must be sent to apply, `if-invited` when it is only sent on request, `none` when there is no paper file.
- `warning`: anything unclear, such as two sources that disagree.
- `checkedAgainstNotice`: set it to `true` only after comparing the entry with the official notice. Until then the page shows a caution.

The full list of fields is in `src/lib/schema.ts`. The build fails if a date is impossible, a translation is missing or the posts don't add up.

## Daily search for new concours

Every morning at 7:20, `.github/workflows/find-concours.yml` looks for new concours and opens one issue listing what it found, with links and deadlines. It never changes the site. Tick the ones to add, prepare their files, then close the issue.

It reads Tunisie Concours (which follows concours.gov.tn), Kedma.TN and Concouret. It can't read concours.gov.tn or emploi.nat.tn directly, because they don't answer GitHub's servers, and it doesn't read Facebook. If a website can't be read, the job fails and GitHub sends an email.

## Publishing

`.github/workflows/site.yml` checks every pull request. When a change reaches `main`, it publishes the site to GitHub Pages. It also rebuilds the site every night to remove closed concours.

GitHub Pages must be turned on once: **Settings > Pages > Source > GitHub Actions**.

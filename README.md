# @unicorn (atunicorn.io)

It's a place to express your uniqueness
in ways that inspire us to feel more confident
in our everyday life

A small image-sharing site. You sign up with an email, pick a username, write an
about page in Markdown, and post pictures. Everyone's posts land in one feed.

Live at **[atunicorn.io](https://atunicorn.io)**.

## What it does

- **One shared feed.** Every post from every unicorn, newest first, filtered
  client-side by username or description through `?search=`.
- **Posts are an image and a description.** Uploads are resized in the browser
  to 1280x1280 JPEG before they leave the device; GIFs are passed through
  untouched. Limits are 7MB for an image, 2MB for a GIF.
- **NSFW posts are covered** until the reader taps to reveal them.
- **Light or dark**, chosen from the nav and remembered per browser.
- **A profile per user** at `/profile/<id>`, with a username, an avatar and a
  Markdown about page.
- **Email and password accounts.** The address must be verified before the
  session is kept - an unverified user is signed straight back out.
- **Posting is approval-gated.** A new account can sign in and set up a profile,
  but sees "Account is pending for approval" and cannot upload until someone
  sets its `approved` flag.

## How it fits together

```
browser (Next.js static export)
   |
   |-- Firebase Auth ............ accounts, email verification, ID tokens
   |-- Realtime Database ........ posts, users, username index (live subscriptions)
   |-- Firebase Hosting ......... serves out/ with clean-URL rewrites
   |
   `-- Cloudflare Worker ........ /upload and /delete
            |
            `-- Cloudinary ...... the actual image storage
```

Images do not go to Firebase Storage. The browser sends them to a Cloudflare
Worker, which verifies the caller's Firebase ID token against Google's JWKS,
re-checks `users/<uid>/approved` in the database, and only then signs the
Cloudinary request. The Cloudinary API secret never reaches the browser. See
[docs/image-storage.md](docs/image-storage.md).

The UI is React Native components rendered on the web through `react-native-web`,
styled by **Actheme** - a shorthand DSL over `styled-components` where
`'f:1 p:s3 bg:grey br:s5'` means flex 1, padding at scale step 3, grey
background, radius at step 5. Colours carry alpha variants by suffix
(`black300` is black at 0.6), and the palette has a light and a dark set, so
`bg:white` is the page surface in either mode rather than a literal white. All
of it lives in the `pack` workspace under `@packs/`, so the same components could be
mounted by a native app; `pages/` holds nothing but re-exports.

## Running it

```bash
yarn install
yarn dev
```

Open [http://localhost:8080](http://localhost:8080). The dev server talks to the
real Firebase project, so a local login is a real login.

| Script                        | What it does                                                        |
| ----------------------------- | ------------------------------------------------------------------- |
| `yarn dev`                    | Next dev server on port 8080 (webpack, not Turbopack)                |
| `yarn build`                  | Static export into `out/`                                            |
| `yarn start`                  | Firebase Hosting emulator over `out/`, also on 8080                  |
| `yarn static`                 | `build` then `start` - the closest thing to production, locally      |
| `yarn deploy`                 | Build, then deploy hosting and database rules to Firebase            |
| `yarn storage:worker:dev`     | Run the Cloudinary Worker locally with wrangler                      |
| `yarn storage:worker:deploy`  | Deploy the Worker                                                    |

Other emulators are configured on their usual ports: auth 9099, database 9000.

## Tests

```bash
node --test tests/route-state.test.js
```

Route construction is the one piece with real tests, because the static export
and the Hosting rewrites have to agree on trailing slashes.

## Routes

`trailingSlash` is on and the export is static, so every route needs a matching
HTML shell and a rewrite in [firebase.json](firebase.json).

| Route                    | Screen                                        |
| ------------------------ | --------------------------------------------- |
| `/`                      | the feed (`?search=` filters it)              |
| `/post/<id>/`            | a single post                                 |
| `/profile/<id>/`         | a profile and its posts                       |
| `/profile/<id>/about/`   | that profile's Markdown about page            |
| `/about/`                | the site's own about page                     |
| `/<anything>/`           | the feed - the shell the catch-all rewrite serves |

## Data

```
posts/<uid>/<postId>   id, userId, username, avatar, url, desc, nsfw, updated
users/<uid>            id, username, url, about, approved
usernames/<username>   uid   (uniqueness index)
```

Rules are in [database.rules.json](database.rules.json). Posts and users are
world readable; the root is closed by default. Three things are enforced there
rather than in the client:

- An account cannot set its own `approved` flag.
- Writing a post requires `users/<uid>/approved === true`, so approval gates the
  database as well as the Worker. Deleting your own post stays allowed either way.
- A username can only be claimed when `usernames/<name>` is free and matches
  `^[a-z0-9]{3,15}$`, with `unicorn` reserved. That index is what makes usernames
  unique, and claiming one also needs `metadata/usernamesReady` to be true.

## Configuration

`next.config.js` only forwards an explicit allowlist of environment variables
into the client bundle - `version`, `name`, `description`, `host`,
`assetPrefix`, `storageProvider`, `storageApiUrl`. Anything else stays server
side. Defaults live in `.env` and `@packs/pack/store/configs.js`, and the
Cloudinary Worker's own secrets are set through wrangler, not here.

## Deploying

`yarn deploy` is the path in use: it builds and pushes hosting and database
rules to the `unicorn-ee877` project. The Worker deploys separately with
`yarn storage:worker:deploy`.

There is no CI deploy: releases are pushed by hand from a machine that is
logged in to Firebase.

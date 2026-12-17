# GreekFitUMD

Wellness challenges for fraternities and sororities: log workouts, steps, sleep and water, compete house vs house, and use Safe Night to check in with a buddy and get home safe. Class prototype for BMIN305, built with the help of Claude (AI).

## Put it online with GitHub Pages (about 10 minutes, free)

1. Make a free account at github.com (skip if you have one).
2. Click the **+** in the top right, then **New repository**. Name it `greekfit`, set it to **Public**, and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Open the `GreekFit` folder on your Desktop, select **everything inside it** (index.html, app.js, styles.css, sw.js, manifest.webmanifest, README.md and the `icons` folder), and drag it all onto the GitHub page. Click **Commit changes**.
   - Check that the `icons` folder came along. If it didn't, click **Add file, Upload files** and drag the folder in again.
5. Go to **Settings**, then **Pages** (left sidebar). Under **Branch**, pick `main` and `/ (root)`, then **Save**.
6. Wait a minute or two and refresh. The link appears at the top: `https://YOUR-USERNAME.github.io/greekfit/`

## Install it on a phone

- **iPhone:** open the link in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open the link in Chrome, tap the menu, then **Install app** (or **Add to Home screen**).

It opens full screen with its own icon, and works offline after the first visit.

## Updating it

Change a file, then upload it again on GitHub the same way (it replaces the old one). Phones pick up the new version the next time the app is opened with a signal.

## Before you record or share

- Confirm the phone numbers in `RESOURCES` near the top of `app.js` (UMPD and NITE Ride) are still current.
- Chapters, member counts and leaderboard scores are demo data. Edit the `CHAPTERS` list at the top of `app.js` to change them. `pinned` keeps a chapter at the top of the board.
- Everything a user logs is stored only on their own phone.

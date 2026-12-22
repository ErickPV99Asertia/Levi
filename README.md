# Levi

Personal expense tracker (PWA). Everything is stored on the device (localStorage).

## Install
1. Host the folder on any HTTPS static host (Netlify Drop, GitHub Pages, Cloudflare Pages).
2. Open the URL in Chrome on Android, menu > Add to Home screen.
3. After a code update, bump `CACHE` in sw.js so installed copies refresh.

## Quick-add from outside (deep links / shortcuts)
Open the app URL with query parameters:

    https://YOUR-HOST/?amount=12.50&note=coffee&currency=USD&category=food&account=cash&save=1

- `amount` (required to log), `note`, `currency` (must exist in Settings), `category` and `account` (id or name), `type` (expense | income), `date` (YYYY-MM-DD)
- `save=1` logs it silently. Without it the Add sheet opens prefilled.
- With no category it lands in the Categorize queue.
- `text=12.50 lunch` is parsed like voice input (amount, currency, note, guessed category).
- `tab=sort|budgets|accounts|home` opens a tab. The app also registers as a Share target (shared text becomes the note).
- Android automation (Tasker, MacroDroid, Samsung Routines, Google Assistant shortcuts) can open these URLs.
- In the page console or other scripts: `Spend.capture({amount: 5, note: 'bus', save: '1'})`.

- `type=income` makes it income; the app also has a home-screen shortcut "Add income".

## Voice
The mic button in the Add sheet uses the browser speech recognition (Chrome on Android) and feeds the text to the same parser: "12.50 lunch", "coffee $3", "income 500 salary".

## Notes
- Debt payments are transfers, not expenses (the purchase already counted when you spent it).
- Budgets and totals are in your main currency; other currencies convert with the rates in Settings.

## Two-phone sync via Google Sheet (optional)
1. New Google Sheet > Extensions > Apps Script. Paste `google-sheet-script.gs`, save.
2. Project Settings (gear) > Script properties > add `TOKEN` = a long random string.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Authorize, copy the `/exec` link.
   (Updating the script later: Deploy > Manage deployments > pencil > New version. The link stays the same.)
4. On each phone: Settings > Sync with Google Sheet. Paste the same link and token, Save and test.
Changes (adds, edits, deletes, categories, budgets, accounts) go to the sheet and to the other phone: about every 20 seconds while the app is open, right after you save, and when you come back to the app. The sheet also gets readable Transactions, Accounts and Categories tabs. Offline changes catch up later. If two people edit the same item, the newest edit wins.
Safety: the link works only with the token, and the token lets a phone read and write your data. Share both only with someone you trust. To cut access: delete the deployment or change TOKEN.

## Language and who logged it
- First launch asks for your language (English or Español) and your name. Change either later in Settings (⚙).
- Every new entry is stamped with the name of the person who logged it, shown on each row. Editing an entry keeps the original author. Entries made before you set a name stay blank.
- The name and language live only on each phone, so you and your partner each see your own language.
- Update order if you already use Sheet sync: paste the new `google-sheet-script.gs` and deploy a new version first, then update the app. The sheet gets a "Logged by" column.

## Updates
- Settings has **Check for updates**. It compares your version with the live site and, if there's a newer one, clears the app's saved files and reloads (your entries stay).
- The app also checks by itself every few hours and offers an **Update** button when a new version is out.
- When you publish a new build, change the number in `version.js` (for example 19 to 20) along with the other files. That number is what phones compare.

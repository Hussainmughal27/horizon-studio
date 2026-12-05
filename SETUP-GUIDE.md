# Horizon admin and analytics: setup guide

You do not need to write any code. You only copy and paste. Allow about 30 minutes.

## What you now have

| Feature | Where |
|---|---|
| Private admin panel (log in, add, edit, delete, publish projects, upload images) | `yourwebsite.com/admin/` |
| Private analytics (visitors, page views, traffic sources, countries, devices) | Admin panel, "Analytics" tab |
| Google Analytics 4 (Google's own detailed reports) | analytics.google.com |

Your public website looks exactly the same as before. If Supabase is ever down or not set up, the website quietly shows the projects from `js/data.js` instead, so it never breaks.

You need two free accounts: **Supabase** (database, login, images) and **Google Analytics**.

---

## Step 1. Create your Supabase project

1. Go to https://supabase.com and sign up (the free plan is enough).
2. Click **New project**. Name it `horizon`. Choose a strong **database password** and save it somewhere safe (you will not need it again for this guide). Pick the region closest to your visitors.
3. Wait about 2 minutes until it finishes setting up.

## Step 2. Create the tables (one paste)

1. In Supabase, click **SQL Editor** in the left menu, then **New query**.
2. Open the file `setup/1-database.sql` from this folder, copy **everything**, paste it into the editor, and click **Run**.
3. You should see "Success. No rows returned". If you run it twice, nothing is lost.

This creates your projects table (with your 3 current projects already in it), the visitor counter, the image storage, and the security rules.

## Step 3. Connect the website to Supabase

1. In Supabase, click the **gear icon (Project Settings)**, then **API** (or "API Keys").
2. Copy the **Project URL** (looks like `https://abcdxyz.supabase.co`).
3. Copy the **Publishable key** (it may be called **anon public** key on older projects).
4. Open `js/config.js` and paste them between the quotes:

```js
SUPABASE_URL: "https://abcdxyz.supabase.co",
SUPABASE_ANON_KEY: "sb_publishable_xxxxxxxxxxxxxxxx",
```

**Important:** never paste the **secret** or **service_role** key anywhere in this website. The publishable key is designed to be public. Your security comes from the database rules you installed in step 2.

## Step 4. Create your admin login

1. In Supabase click **Authentication**, then **Users**, then **Add user**, then **Create new user**.
2. Enter your email and a strong password. **Tick "Auto Confirm User".** Click **Create user**.
3. Go back to **SQL Editor** and open a new query. Open `setup/2-make-me-admin.sql`, replace `PUT-YOUR-EMAIL-HERE@example.com` with your email (keep the quotes), paste it in and click **Run**. You should see your email listed.

## Step 5. Switch off public sign-ups (important for security)

1. In Supabase go to **Authentication**, then **Sign In / Providers** (on some versions: **Settings**).
2. Turn **off** "Allow new users to sign up".
3. Save.

Even without this step strangers could not change anything (only emails listed by step 4 are admins), but turning it off is the safer setting.

## Step 6. Set up Google Analytics 4

1. Go to https://analytics.google.com and sign in with your Google account.
2. **Admin** (gear) then **Create** then **Property**. Name it "Horizon Web Studio".
3. Choose **Web** as the platform, enter your website address, and create the **data stream**.
4. Copy the **Measurement ID** (it starts with `G-`).
5. Paste it in `js/config.js`:

```js
GA_MEASUREMENT_ID: "G-ABC123XYZ9",
```

Google needs up to 24 hours before the first numbers appear in its reports.

## Step 7. Try it on your computer first

1. Open a terminal in this folder and run: `python3 -m http.server 8000`
2. Visit http://localhost:8000/admin/ and log in with the email and password from step 4.
3. Check these in order:
   - You see your 3 projects.
   - Press **+ Add project**, add a title and a screenshot, tick **Published**, and **Save**.
   - Open http://localhost:8000/ and check the new project appears.
   - Edit it, unpublish it, and delete it.

Visits from your own computer are not counted on localhost, and once you log in to the admin, that browser is no longer counted on the real site either. That keeps your own testing out of your numbers.

## Step 8. Put it online

Upload the whole folder the same way you already publish your website (for example, push to GitHub Pages). Then visit `yourwebsite.com/admin/`.

Bookmark the admin address. It is not linked from anywhere o   n your website and is hidden from search engines.

---

## Daily use

**Add a project:** Admin, Projects, **+ Add project**. Fill in the title, description, links, choose a screenshot, tick **Published**, Save.
Screenshots can be PNG, JPG or WebP. Very large pictures are shrunk for you automatically.

**Drafts:** untick Published to keep a project hidden while you work on it.

**Order:** use the up and down arrows. The website follows the same order.

**Analytics:** Admin, **Analytics** tab. Choose 7, 30 or 90 days. You see visitors, page views, where visitors came from (Google, Instagram, direct, other websites), countries, top pages and devices. For deeper reports use **Open Google Analytics**.

**Showing the Google report inside the admin (optional):** in Google Looker Studio create a free report from your GA4 property, then **Share, Embed report**, copy the embed link and paste it into `LOOKER_STUDIO_EMBED_URL` in `js/config.js`.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Admin says "Not connected yet" | `js/config.js` is empty or has a typo. Redo step 3. |
| "Wrong email or password" | Use the exact user from step 4. Reset the password in Supabase, Authentication, Users. |
| "This account is not an admin" | Run `setup/2-make-me-admin.sql` again with the same email you log in with. |
| Cannot reach Supabase / admin stuck | **Free Supabase projects pause after about a week without use.** Open supabase.com, click your project, then **Restore project**. Your public website keeps working meanwhile. |
| New project not on the website | Check the pill says **Published**. Refresh the page (Ctrl+Shift+R). |
| Countries show "Unknown" | Keep `GEO_LOOKUP: true` in `js/config.js`. |
| Analytics tab is empty | Normal at first. Visit your live site from your phone (not logged in to admin), then Refresh. |
| You forgot which Measurement ID | analytics.google.com, Admin, Data streams. |

---

## Security notes (the simple version)

- Only emails listed in the `admins` table can add, edit or delete anything. Everyone else, including anyone who finds your admin page, can only read published projects.
- The admin page has a strict content security policy, escapes everything it displays, and logs you out after 30 minutes of no activity.
- Your visitor counter stores no names and no IP addresses, only a random code kept in the visitor's browser.
- Use a long, unique password for your admin login and keep your Supabase account protected too (turn on two-factor sign-in on supabase.com and on Google).
- **Privacy:** Google Analytics uses cookies, and the country backup lookup contacts ipapi.co. If you have visitors in the EU or UK, add a short privacy notice (and ideally a cookie banner) to your website. Set `GEO_LOOKUP: false` if you prefer not to contact ipapi.co.
- Visitors who send "Do Not Track" are not counted.
- Anyone could in theory send fake visits to the counter, as with any public form. It cannot harm your data, and Google Analytics numbers are unaffected.

## Files added or changed

New: `admin/` (the panel), `setup/` (the two SQL files), `js/config.js`, `js/analytics.js`, `js/projects-loader.js`, `js/supabase-lite.js`, this guide.
Changed (small edits): the script lines at the bottom of `index.html`, `projects.html`, `project.html`, `contact.html`, `404.html`; two safety guards in `js/site.js` (a project with no live link, a site with no projects); one new CSS rule at the end of `css/styles.css`. `js/data.js` stays as your automatic backup.

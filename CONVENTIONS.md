# ELVA | Online fitness coaching (Web Dev, Group 3)

Stack: HTML, CSS, JavaScript, Bootstrap 5.3 (CDN). PHP back end later.

## 1. Folder structure

```
/
├─ index.html              public pages live at the root
├─ login.html, signup.html, coaches.html, about-us.html, contact.html ...
├─ template.html           START EVERY NEW PAGE FROM THIS FILE
├─ style-guide.html        shows every shared class (buttons, cards, tags...)
├─ client/                 pages of the client area
├─ coach/                  pages of the coach area
├─ admin/                  pages of the admin area
├─ css/
│   ├─ base.css            shared styles (colors, navbar, buttons, cards, footer)
│   └─ <page-name>.css     one CSS file per page (only what is special to that page)
├─ js/
│   ├─ main.js             shared JS (active navbar link, footer year)
│   └─ <page-name>.js      one JS file per page
├─ images/
├─ README.md              project description
└─ CONVENTIONS.md        these rules
```

## 2. File names

- lowercase, words separated by hyphens, English: `event-details.html`, `coach-dashboard.html`
- no spaces, no capitals, no accents
- a page and its files share the name: `coach-dashboard.html`, `css/coach-dashboard.css`, `js/coach-dashboard.js`

## 3. Starting a new page

1. Copy `template.html` to the right folder with the page name (`coach/coach-sessions.html`).
2. Pages inside a folder (`coach/`, `client/`, `admin/`) add `../` before every path:
   `../css/base.css`, `../js/main.js`, and the links of the navbar and footer.
3. Write your content inside `<main>`. Do not change the header or the footer.
4. Put page-specific CSS in `css/<page-name>.css`. Do not edit `base.css` for one page.
   Missing a shared style? Tell the team, then change `base.css` in its own branch.
5. Look at `style-guide.html` before writing new CSS: the piece may already exist.

## 4. Git: branches

- Never work on `main`.
- One branch per page, named `page/<page-name>`:
  `page/coach-dashboard`, `page/login`, `page/event-details`
- Shared files (`base.css`, `template.html`, `main.js`): `page/template` or `page/base-css`
  and tell the team before merging.

```bash
git checkout main
git pull                              # always start from the latest main
git checkout -b page/coach-dashboard  # create your branch
# ... work ...
git add .
git commit -m "Add coach dashboard page"
git push -u origin page/coach-dashboard
```

Then open a **Pull request** on GitHub (base: `main`) and ask a teammate to review it.

Keep your branch up to date:

```bash
git checkout main && git pull
git checkout page/coach-dashboard
git merge main
```

## 5. Git: commit messages

Imperative mood (as if giving an order), short, English, no final dot.

| Good | Bad |
|---|---|
| `Add coach dashboard page` | `added dashboard` |
| `Fix navbar hover on mobile` | `fixes` |
| `Update sessions table layout` | `I changed some stuff` |
| `Remove unused images` | `Final version` |

One commit = one idea. Commit often.

## 6. Colors and fonts (from base.css)

| Name | Hex | Use |
|---|---|---|
| Navy | `#121E3C` | text, navbar, dark buttons |
| Orange | `#E86C2B` | buttons, highlights (text on orange is always navy) |
| Orange text | `#C2511A` | orange words on a light background |
| Green | `#1F7A5A` | success / health only |
| Off-white | `#F4F6FA` | light surfaces |

Fonts: Manrope (everything), Playfair Display (the ELVA logo only).

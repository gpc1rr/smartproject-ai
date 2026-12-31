# SmartProject AI

**A bilingual (English / العربية) project risk and delay predictor for any project type: construction, infrastructure, software, events and operations.**

Write a short note about what is happening on a project. The app returns a risk score, the expected delay, a 3-step action plan and an email ready to send.

**Live demo:** https://gpc1rr.github.io/smartproject-ai/

## Features

- **Risk analyzer:** turns a note in English or Arabic into a score, delay estimate, category and action plan.
- **Projects:** add, edit, search and filter projects, with planned against actual progress and budget use.
- **Finish date forecast:** projects the finish date from the average pace of work so far.
- **Risk register:** tracks every action. Each completed step lowers the risk, and three steps close it.
- **Executive email and summary export** for each risk, in the selected language.
- **CSV export, backup and restore.** Data stays in the browser (localStorage).
- **Full RTL support**, responsive layout, keyboard focus states and reduced-motion support.

## Run it

No build step and no dependencies. Open `index.html` in a browser.

## How it works

| File | Role |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Design and responsive / RTL layout |
| `engine.js` | Bilingual rule engine |
| `app.js` | Interface, project data, forecasts, risk register, exports |

**Risk score.** Each rule that matches the note has a weight, and the weights combine as `score = 100 × (1 − Π(1 − weight))`. The matched triggers are always shown, so every score can be explained.

**Project risk.** The highest of its open risks and its schedule gap (planned minus actual progress).

**Forecast finish.** `start + elapsed days ÷ actual progress`. This assumes a steady pace, so treat it as an early signal and not a schedule.

**Claude analysis.** When hosted as a Claude artifact, free-text notes are analyzed by Claude, with the rule engine as fallback. On GitHub Pages the rule engine does all the analysis.

## Note

Sample projects and figures are fictional. Estimates support, and do not replace, expert judgment.

---

<div dir="rtl">

## نبذة بالعربية

تطبيق ثنائي اللغة لتوقّع مخاطر المشاريع وتأخيرها، ويناسب مشاريع الإنشاءات والبنية التحتية والبرمجيات والفعاليات والتشغيل. اكتب ملاحظة قصيرة لتحصل على درجة الخطر والتأخير المتوقع وخطة من 3 خطوات وبريد جاهز للإرسال، مع إدارة للمشاريع وسجل للمخاطر وتصدير للبيانات.

للتشغيل: افتح ملف `index.html` في المتصفح مباشرة.

</div>

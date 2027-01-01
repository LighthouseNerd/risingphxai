# Fix log

## 2026-12-31 - Contact and consultation form destination and captcha
- The /contact/ and /book-consultation/ forms now send leads to justin@risingphxai.com through FormSubmit's normal form POST address, https://formsubmit.co/justin@risingphxai.com.
- Those forms now submit as a normal POST with _captcha set to true, so FormSubmit can show its captcha page. The honeypot, 3-second timer and math question are unchanged.
- The new email address must be activated once through the email FormSubmit sends after the first submission.
- Published to GitHub LighthouseNerd/risingphxai, branch main, on Dec 31, 2026 at about 9:57 PM Phoenix time, after parent commit 906f506:
  - 0ec0d3e: assets/js/site.js
  - e35529c: contact/index.html
  - 9142121: book-consultation/index.html
  - 19dd34b: FIX_LOG.md
- Side effect: the upload changed the footer text "Terms &amp; Conditions" to "Terms & Conditions" on those two pages. Restored below.
- Rollback (first batch): revert the four commits, newest first, and push:
  git revert --no-edit 19dd34b 9142121 e35529c 0ec0d3e
  git push origin main
- Alternative rollback: restore the files from 906f506 and push:
  git checkout 906f506 -- assets/js/site.js contact/index.html book-consultation/index.html
  git rm FIX_LOG.md
  git commit -m "Restore previous contact form destination and captcha setting"
  git push origin main

## 2026-12-31 - Homepage form destination and captcha; footer encoding restored
- assets/js/home-v2.js: the homepage form now sends to https://formsubmit.co/justin@risingphxai.com as a normal POST with _captcha "true" (same as /contact/). Honeypot, timer and validation unchanged.
- contact/index.html and book-consultation/index.html: footer restored to "Terms &amp; Conditions" (files now match the intended versions byte for byte).
- Published about 10:02 PM Phoenix time:
  - 6067e7c: assets/js/home-v2.js
  - 1d59620: contact/index.html (footer)
  - 15c9470: book-consultation/index.html (footer)
- Rollback for the homepage form: git revert --no-edit 6067e7c && git push origin main (or restore assets/js/home-v2.js from 906f506).
- Full rollback of all lead form changes: restore assets/js/site.js, assets/js/home-v2.js, contact/index.html and book-consultation/index.html from 906f506, remove FIX_LOG.md, commit and push.

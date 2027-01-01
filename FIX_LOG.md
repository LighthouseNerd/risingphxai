# Fix log

## 2026-12-31 - Contact and consultation form destination and captcha
- The /contact/ and /book-consultation/ forms now send leads to justin@risingphxai.com through FormSubmit's normal form POST address, https://formsubmit.co/justin@risingphxai.com.
- Those forms now submit as a normal POST with _captcha set to true, so FormSubmit can show its captcha page. The honeypot, 3-second timer and math question are unchanged.
- The new email address must be activated once through the email FormSubmit sends after the first submission.
- Other pages, including the homepage form, were not changed.
- Rollback: run git revert followed by the commit hash of this change, then git push origin main. The previous version is also available locally on backup branch backup-before-lead-form-change (906f506).

# Georgia Senior Justice Navigator

A static, GitHub Pages-compatible demonstration of a resource navigator for older Georgians. Open `index.html` in a browser or serve the directory with `python3 -m http.server 8000`.

The landing page uses a forest-green and sage identity, clear resource entry points, responsive cards, and wrapping mobile navigation. Accessibility controls provide larger text, high contrast, and browser-based read-aloud.

## Prototype limitations

- The navigator uses prewritten, keyword-based responses and a limited contextual follow-up; it is not an AI service, a live navigator, or a substitute for professional advice. It may not understand every question. Chat messages remain in the page until starting over or refreshing; browser voice recognition may send audio to the browser's speech provider.
- The case workspace supports fictional intake, status and follow-up dates, tasks, and referral tracking. Changes disappear when the page is refreshed, referrals are not sent, and follow-up dates do not trigger reminders. It is not a secure case-management system; do not enter real personal or sensitive information. Dashboard figures are separate fictional aggregates, not workspace data.
- The executive dashboard is a standalone Power BI-style demonstration, not a Power BI integration. Its county, support-area, and quarterly filters apply to fictional 2025 aggregates; earlier quarters are scaled sample data. Interactions are not unique people, and completion rates are completed referrals divided by all referrals in the selected view.
- The county selector lists all 159 Georgia counties. Direct local aging agency contacts are included for Bibb, Chatham, Cobb, and Fulton; for other counties, use the linked statewide directory. Services and eligibility should be confirmed with providers.
- The safety check-in is not a diagnosis or a report. Call 911 for immediate danger.
- The fraud risk assessment is an optional, local-only demonstration: answers are not sent or saved and disappear on refresh or starting over. Its warning signs and next steps cannot confirm or rule out fraud, and submitting it does not make a report. Do not enter personal or sensitive information.

Resource information is based on the [Georgia Division of Aging Services local assistance directory](https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance), the [Georgia Department of Public Health agency directory](https://dph.georgia.gov/sfmnp-area-agencies-aging), [Georgia Legal Aid](https://www.georgialegalaid.org/find-legal-help), [Georgia's elder abuse reporting guidance](https://georgia.gov/report-elder-abuse), and the [FTC fraud reporting site](https://reportfraud.ftc.gov/). Review contacts and eligibility before using the prototype in a public-facing program.

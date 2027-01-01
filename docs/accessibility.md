# PlanBoard Accessibility

## Overview

PlanBoard aims to provide an accessible, inclusive,
and consistent web application experience across
desktop and mobile devices.

Accessibility improvements are designed to preserve
application functionality, security, performance,
and visual consistency.

## Accessibility Target

PlanBoard targets the Web Content Accessibility
Guidelines (WCAG) 2.2 Level AA.

This target does not represent formal certification
or verified full conformance.

## Accessibility Features

### Navigation

- Semantic HTML landmarks.
- Accessible navigation labels.
- Logical heading hierarchy.
- Descriptive browser page titles.
- Skip-to-content navigation.
- Visible keyboard focus indicators.
- Route focus management.
- Accessible mobile navigation.
- Focus restoration after menu dismissal.

### Authentication and Forms

- Associated form labels.
- Accessible field descriptions.
- Invalid field indicators.
- Accessible password visibility controls.
- Keyboard form submission.
- Accessible validation feedback.
- Reduced duplicate validation announcements.
- Accessible server error messages.

### Projects and Tasks

- Accessible project and task actions.
- Keyboard-accessible filters.
- Expandable project and task groups.
- Accessible completion indicators.
- Text-based task status and priority labels.
- Accessible loading and empty states.
- Pending mutation announcements.
- Mutation failure feedback.
- Successful mutation feedback.

### Dialogs

- Accessible dialog and alert dialog roles.
- Associated dialog titles and descriptions.
- Initial focus management.
- Keyboard focus trapping.
- Focus restoration after dismissal.
- Safe initial focus for destructive confirmations.
- Pending mutation dismissal protection.
- Scrollable content at enlarged text sizes.

### Dashboard

- Semantic heading hierarchy.
- Meaningful statistics labels.
- Text-based chart summaries.
- Accessible project progress indicators.
- Text-based deadline information.
- Non-animated task status charts.

### Account Settings

- Accessible account menu names.
- Decorative profile avatar indicators.
- Accessible appearance controls.
- Accessible profile forms.
- Accessible password change forms.
- Accessible account deletion confirmation.

### Visual Accessibility

- Light and dark themes.
- Improved semantic text contrast.
- Improved destructive action contrast.
- Improved input boundary contrast.
- Responsive layouts.
- Enlarged text support.
- Reduced-motion preference support.
- Forced-colors focus improvements.

## Automated Accessibility Testing

PlanBoard uses Playwright and axe-core to detect
automated accessibility violations.

The accessibility test suite covers WCAG Level A
and Level AA rules.

### Test Coverage

Current axe-core coverage as of v1.2.0.

| Category               | Tests |
| ---------------------- | ----: |
| Public pages           |    16 |
| Private pages          |    20 |
| Form validation states |    12 |
| Workspace dialogs      |    40 |
| Today rescheduling menu |     4 |
| Empty Today planner     |     4 |
| Mobile navigation      |     2 |
| Total                  |    98 |

### Browser Configuration

- Browser: Chromium.
- Desktop viewport: 1280 × 800 CSS pixels.
- Mobile viewport: 320 × 640 CSS pixels.
- Color schemes: Light and dark.
- Reduced-motion preference enabled for axe scans.
- Isolated authentication and API fixtures.
- Disposable project and task data.

The browser tests do not require production
authentication credentials or production data.

### Run Accessibility Tests

From the repository root:

    npm --prefix app run test:e2e -- e2e/accessibility-axe.spec.js

Generate an HTML report:

    npm --prefix app run test:e2e -- e2e/accessibility-axe.spec.js --reporter=list,html

Open the generated report:

    cd app
    npx playwright show-report

## Accessibility Audit History

### Initial Detailed Audit

The initial detailed accessibility audit identified
issues affecting:

- Dialog reflow at enlarged text sizes.
- Light-theme completion text contrast.
- Amber status and priority text contrast.
- Destructive action text contrast.
- Dark-theme input boundary contrast.
- Account menu accessible names.
- Public route browser titles.
- Mobile navigation focus management.
- Reduced-motion preferences.
- Validation and mutation announcements.

### Remediation

Accessibility remediation was implemented in the
following areas:

| Area                      | Implementation |
| ------------------------- | -------------- |
| Dialog reflow             | Improved       |
| Completion colors         | Improved       |
| Amber semantic colors     | Improved       |
| Destructive action colors | Improved       |
| Input boundaries          | Improved       |
| Account menu names        | Improved       |
| Page titles               | Improved       |
| Mobile focus management   | Improved       |
| Reduced motion            | Improved       |
| Validation announcements  | Improved       |
| Dialog announcements      | Improved       |
| Mutation announcements    | Improved       |
| Forced-colors focus       | Improved       |

Implementation status does not independently
establish WCAG conformance.

## Lighthouse Accessibility Audit

Audit date: December 27, 2026.

Browser: Google Chrome.

### Page Results

| Page            | Desktop | Mobile |
| --------------- | ------: | -----: |
| Login           |     100 |    100 |
| Register        |     100 |    100 |
| Forgot Password |     100 |    100 |
| Dashboard       |     100 |    100 |
| Projects        |     100 |    100 |
| Tasks           |     100 |    100 |
| Settings        |     100 |    100 |
| Average         |     100 |    100 |

These are historical local audit results for the
tested browser configuration and page states.

A Lighthouse accessibility score of 100 does not
establish full WCAG conformance.

### Dialog Snapshot Results

| Dialog         | Desktop | Mobile |
| -------------- | ------: | -----: |
| Create Project |   23/23 |  23/23 |
| Edit Project   |   23/23 |  23/23 |
| Delete Project |   21/21 |  21/21 |
| Create Task    |   23/23 |  23/23 |
| Edit Task      |   23/23 |  23/23 |
| Delete Task    |   21/21 |  21/21 |
| Delete Account |   23/23 |  23/23 |

The dialog snapshot results represent passed
automated checks, rather than percentage scores.

## Axe-Core Audit Results

Audit date: December 28, 2026.

Verified baseline commit: 6e5b73b.

| Metric                        |                    Result |
| ----------------------------- | ------------------------: |
| Total tests                   |                        74 |
| Passed tests                  |                        74 |
| Failed tests                  |                         0 |
| Pass rate                     |                      100% |
| Reported automated violations |                         0 |
| Duration                      | Approximately 2.8 minutes |

### Results by Category

| Category          | Passed |
| ----------------- | -----: |
| Public pages      |  16/16 |
| Private pages     |  16/16 |
| Form validation   |  12/12 |
| Workspace dialogs |  28/28 |
| Mobile navigation |    2/2 |

### Findings Requiring Manual Review

The automated report contained manual-review
attachments in 34 test cases.

| Rule              | Affected scans |
| ----------------- | -------------: |
| aria-hidden-focus |             30 |
| color-contrast    |              8 |

Some scans contained both rules.

These findings were not automated test failures.

Manual verification is required to determine
whether the reported elements present actual
accessibility barriers.

### Additional Remediation

Subsequent accessibility improvements were recorded
in commit c3917bf:

- Mobile navigation focus.
- Project save announcements.
- Forced-colors focus indicators.

The final regression results for this later commit
must be recorded separately from the verified
74-test baseline.

## v1.2.0 Regression Results

The January 1, 2027 full Chromium suite passed all 317 tests, including
98 axe-core page, dialog, and menu scans. Contrast, focus management,
keyboard navigation, reduced motion, reflow, and validation-announcement
regression cases also passed. Appearance tests cover desktop, tablet, and
mobile layouts in both themes.

These results are automated regression evidence, not a formal WCAG
conformance certification. Manual assistive-technology and live production
testing remain separate checks.

## Manual Keyboard Testing

PlanBoard has received successful manual keyboard
verification results during development.

Previously reported passing areas include:

- Application layout.
- Login.
- Registration.
- Password recovery.
- Dashboard.
- Projects.
- Tasks.
- Settings.
- Dialog focus trapping.
- Dialog focus restoration.

Repeat affected keyboard checks after significant
changes to navigation, forms, or dialogs.

## Screen Reader Testing

### Test Environment

- Operating system: Ubuntu.
- Screen reader: Orca.
- Browser: Google Chrome or Chromium.

### Verification Scope

- Navigation landmarks.
- Browser page titles.
- Form labels and descriptions.
- Password visibility controls.
- Form validation messages.
- Dialog titles and descriptions.
- Pending resource operations.
- Failed mutations.
- Successful mutations.
- Focus restoration.

Historical manual screen reader verification
reported passing results across the main
application sections.

However, complete speech-output verification
for every updated dialog and mutation state
has not been independently established.

## Release Verification

Before production deployment:

- Run frontend lint checks.
- Run frontend unit tests.
- Run the complete browser test suite.
- Run the axe-core accessibility suite.
- Review unresolved manual findings.
- Verify updated screen reader announcements.
- Verify the deployed application.
- Document remaining accessibility limitations.

## Known Limitations

- Automated accessibility testing cannot detect
  every WCAG violation.
- Manual-review findings require human evaluation.
- Cross-browser and assistive-technology coverage
  remains limited.
- Production authentication flows require
  separate accessibility verification.
- Full WCAG 2.2 Level AA conformance has not
  been established.

## Ongoing Maintenance

Accessibility is an ongoing development
responsibility.

New features and component changes should preserve:

- Keyboard accessibility.
- Accessible names and descriptions.
- Semantic structure.
- Visible focus.
- Appropriate color contrast.
- Accessible application feedback.
- Responsive and enlarged text layouts.

Accessibility regression tests must remain enabled
and should be extended when new functionality
introduces additional interactive states.

## References

- WCAG 2.2:
  https://www.w3.org/TR/WCAG22/

- W3C Accessibility Evaluation:
  https://www.w3.org/WAI/test-evaluate/

- Playwright Accessibility Testing:
  https://playwright.dev/docs/accessibility-testing

- Lighthouse:
  https://developer.chrome.com/docs/lighthouse/

- Orca:
  https://help.gnome.org/orca/

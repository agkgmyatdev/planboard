# Accessibility

## Overview

PlanBoard aims to provide an accessible and inclusive
experience across desktop and mobile web browsers.

Accessibility improvements must preserve usability,
security, application behavior, and visual consistency.

## Accessibility Target

PlanBoard targets WCAG 2.2 Level AA.

This target does not represent formal certification
or verified full conformance.

## Implemented Accessibility Features

### Navigation

- Semantic navigation landmarks.
- Accessible navigation labels.
- Active route indicators.
- Skip-to-content navigation.
- Visible keyboard focus indicators.
- Route focus management.
- Page change announcements.
- Accessible error page landmarks.
- Semantic heading hierarchy.

### Forms

- Associated input labels.
- Accessible validation messages.
- Invalid field indicators.
- Accessible password visibility controls.
- Accessible authentication forms.
- Accessible profile and security forms.
- Accessible project and task forms.
- Accessible account deletion confirmation.

### Dialogs

- Accessible dialog titles and descriptions.
- Keyboard focus management.
- Focus restoration after dialog dismissal.
- Pending mutation dismissal protection.
- Accessible confirmation dialogs.
- Accessible mutation feedback.

### Application Feedback

- Accessible loading states.
- Accessible error states.
- Accessible empty states.
- Resource status announcements.
- Dashboard status announcements.
- Pending mutation announcements.
- Mutation failure announcements.
- Success notifications.

### Visual Accessibility

- Light and dark theme support.
- Semantic task status colors.
- Visible focus indicators.
- Text-based task status information.
- Reduced-motion support for selected animations.
- Non-animated dashboard chart rendering.

## Automated Verification

Run the frontend checks from the repository root:

    npm --prefix app run lint
    npm --prefix app test
    npm --prefix app run build

A valid frontend environment configuration is required
for the production build.

### Verification Baseline

Date: December 27, 2026

| Check                     | Result  |
| ------------------------- | ------- |
| Frontend tests            | 138/138 |
| Failed tests              | 0       |
| ESLint                    | Passed  |
| Frontend production build | Passed  |

The baseline was verified using a temporary copy
of the frontend and placeholder build configuration.

## Lighthouse Accessibility Audit

### Audit Environment

- Date: December 27, 2026.
- Browser: Google Chrome.
- Application: Local development frontend.
- Audit mode: Navigation.
- Category: Accessibility.
- Devices: Desktop and simulated mobile.

The following results were reported during
local browser verification.

### Final Page Results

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

### Audit Summary

- Total page audits: 14.
- Perfect accessibility scores: 14.
- Average desktop score: 100.
- Average mobile score: 100.

These results apply to the tested page states
and browser configuration.

A Lighthouse score of 100 does not establish
full WCAG 2.2 Level AA conformance.

### Resolved Accessibility Issues

The dashboard and settings pages initially received
accessibility scores of 98 because their heading
hierarchies skipped heading levels.

The shared CardTitle component was updated to support
semantic HTML heading elements.

Section titles now use level-two headings, while
subsection titles preserve their level-three headings.

Both pages received scores of 100 after the fix.

Related commit:

    96013f1 fix(a11y): correct dashboard and settings heading hierarchy

## Dialog Accessibility Audit

The following dialog states require
confirmed Snapshot audit results:

| Dialog         | Desktop | Mobile  |
| -------------- | ------- | ------- |
| Create Project | Pending | Pending |
| Edit Project   | Pending | Pending |
| Delete Project | Pending | Pending |
| Create Task    | Pending | Pending |
| Edit Task      | Pending | Pending |
| Delete Task    | Pending | Pending |
| Delete Account | Pending | Pending |

Preliminary Snapshot results were reported,
but their interpretation as accessibility scores
or passed-audit counts has not been confirmed.

Dialog verification must not be marked as passed
until the actual audit reports are reviewed.

## Manual Accessibility Audit

Use a disposable test account and non-production data.

### Keyboard Navigation

- [ ] Skip-to-content link is keyboard accessible.
- [ ] Keyboard focus remains visible.
- [ ] Tab order follows a logical sequence.
- [ ] Interactive controls work without a mouse.
- [ ] Dropdown menus support keyboard navigation.
- [ ] Dialogs maintain focus while open.
- [ ] Dialogs restore focus when closed.
- [ ] Route changes move focus appropriately.

### Authentication

- [ ] Login fields have accessible names.
- [ ] Registration fields have accessible names.
- [ ] Password visibility controls are accessible.
- [ ] Validation errors are associated with fields.
- [ ] Password reset feedback is announced.

### Projects

- [ ] Project creation works using a keyboard.
- [ ] Project editing works using a keyboard.
- [ ] Project deletion confirmation is accessible.
- [ ] Pending and failed mutations provide feedback.
- [ ] Focus remains meaningful after deletion.

### Tasks

- [ ] Task creation works using a keyboard.
- [ ] Task editing works using a keyboard.
- [ ] Task completion controls have accessible names.
- [ ] Task filters are keyboard accessible.
- [ ] Task groups can be expanded using a keyboard.
- [ ] Task deletion confirmation is accessible.
- [ ] Pending and failed mutations provide feedback.

### Dashboard

- [ ] Dashboard headings follow a logical hierarchy.
- [ ] Statistics have meaningful labels.
- [ ] Chart information has an equivalent text summary.
- [ ] Deadline information is understandable without color.
- [ ] Loading and error feedback is announced.

### Settings

- [ ] Profile forms are keyboard accessible.
- [ ] Theme controls have accessible names.
- [ ] Password change errors are announced.
- [ ] Account deletion confirmation is accessible.

### Screen Reader

Recommended Linux screen reader:

- Orca on Ubuntu.

Verification checklist:

- [ ] Page titles are meaningful.
- [ ] Navigation landmarks are announced.
- [ ] Form labels are announced correctly.
- [ ] Validation errors are announced.
- [ ] Dialog titles and descriptions are announced.
- [ ] Loading messages are announced.
- [ ] Pending mutations are announced.
- [ ] Mutation failures are announced.
- [ ] Success feedback is announced without duplication.

### Visual Accessibility

- [ ] Light theme text contrast is sufficient.
- [ ] Dark theme text contrast is sufficient.
- [ ] Interactive controls are visually distinguishable.
- [ ] Keyboard focus is clearly visible.
- [ ] Status information does not rely on color alone.
- [ ] Content remains usable at 200% zoom.
- [ ] Content remains usable at 320 CSS pixels.
- [ ] Reduced-motion preferences are respected.

### Browser Audit

- [x] Login page accessibility audit.
- [x] Registration page accessibility audit.
- [x] Forgot password page accessibility audit.
- [x] Dashboard accessibility audit.
- [x] Projects page accessibility audit.
- [x] Tasks page accessibility audit.
- [x] Settings page accessibility audit.
- [ ] Open dialog accessibility audit.

## Verification Status

| Verification                 | Status  |
| ---------------------------- | ------- |
| Accessibility implementation | Done    |
| Frontend automated tests     | Passed  |
| ESLint                       | Passed  |
| Production build             | Passed  |
| Desktop Lighthouse audit     | Passed  |
| Mobile Lighthouse audit      | Passed  |
| Dialog accessibility audit   | Pending |
| Manual keyboard verification | Pending |
| Screen reader verification   | Pending |
| Full visual verification     | Pending |

## Known Limitations

- Automated accessibility scanning is not yet
  integrated into the test suite.
- Dialog Snapshot audit results require confirmation.
- Manual keyboard verification remains pending.
- Screen reader verification remains pending.
- Full visual accessibility verification remains pending.
- WCAG 2.2 Level AA conformance has not been established.

## Release Requirements

Before a production release:

1. Run all frontend checks.
2. Complete the outstanding accessibility checks.
3. Resolve identified accessibility defects.
4. Repeat affected accessibility checks.
5. Document unresolved limitations.

Accessibility improvements should continue throughout
development, testing, and future maintenance.

## References

- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/test-evaluate/
- https://developer.chrome.com/docs/lighthouse/
- https://help.gnome.org/orca/

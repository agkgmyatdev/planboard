# Accessibility

## Overview

PlanBoard aims to provide an accessible and inclusive
experience across desktop and mobile web browsers.

Accessibility improvements should preserve usability,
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

The production build requires valid frontend
environment configuration.

### Verification Baseline

Date: December 27, 2026

| Check                     | Result  |
| ------------------------- | ------- |
| Frontend tests            | 138/138 |
| ESLint                    | Passed  |
| Frontend production build | Passed  |

The baseline was verified using a temporary copy
of the frontend and placeholder build configuration.

These checks do not establish WCAG conformance.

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

- [ ] Login page accessibility audit.
- [ ] Registration page accessibility audit.
- [ ] Forgot password page accessibility audit.
- [ ] Dashboard accessibility audit.
- [ ] Projects page accessibility audit.
- [ ] Tasks page accessibility audit.
- [ ] Settings page accessibility audit.
- [ ] Open dialog accessibility audit.

## Known Limitations

- Automated accessibility scanning is not yet
  part of the test suite.
- Manual browser verification remains pending.
- Screen reader verification remains pending.
- Full color contrast verification remains pending.
- WCAG 2.2 Level AA conformance has not been established.

## Release Requirements

Before a production release:

1. Run all frontend checks.
2. Complete the manual accessibility checklist.
3. Resolve identified accessibility defects.
4. Repeat affected accessibility checks.
5. Document unresolved limitations.

## References

- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/test-evaluate/

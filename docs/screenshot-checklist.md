# Screenshot Checklist

Capture screenshots after running both apps locally.

## Captured In This Pass

```text
docs/screenshots/01-mobile-hero-menu.png
docs/screenshots/02-chat-services-mobile.png
```

These cover:

- Mobile hero with hamburger navigation open
- Messenger-style chat card after a service question
- Business-specific response metadata
- Fixed-height chat viewport with internal scrolling

## Required

- Full app view with Royal Dental Clinic selected
- Chat after asking about services
- Follow-up question showing memory behavior
- Theme selector with a different business selected
- FastAPI Swagger docs at `/docs`
- Structured `/api/chat` response

## Suggested Filenames

```text
docs/screenshots/01-mobile-hero-menu.png
docs/screenshots/02-chat-services-mobile.png
docs/screenshots/03-desktop-full-app-royal-dental.png
docs/screenshots/04-urban-bite-theme.png
docs/screenshots/05-fastapi-docs.png
docs/screenshots/06-structured-response.png
```

## Portfolio Notes

- Keep browser zoom at 100%.
- Use a desktop screenshot first, then one mobile-width screenshot.
- Make sure the selected business, response bubbles, CTA, and business card are visible.
- If port `5173` is occupied by another Vite app, run the frontend on `5174` with `npm.cmd run dev -- --port 5174`.

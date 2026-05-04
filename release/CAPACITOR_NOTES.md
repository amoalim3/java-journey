# Capacitor Notes

This repo now includes [capacitor.config.json](/C:/Users/Administrator/Documents/New%20project/capacitor.config.json) so the project has a clear mobile packaging direction.

## Recommended Path

1. Host the app and backend at a production HTTPS domain.
2. Point Capacitor at that hosted app URL.
3. Add native Android and iOS projects.
4. Configure native sign-in requirements and store assets.

## Important Note

The current app uses cookie-based sessions. That is workable for a hosted mobile webview app, but for a stronger native mobile architecture you may eventually want token-based auth designed specifically for mobile.

## Suggested Future Enhancements

- Add Apple Sign In for iOS compliance coverage
- Add native splash/icon assets
- Add push notifications only if they support a real learning use case
- Move production config out of `config.js` into build-time environment handling

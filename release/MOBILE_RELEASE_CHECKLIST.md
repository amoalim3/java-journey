# Mobile Release Checklist

This project is now scaffolded for a mobile release path, but these items still need to be completed outside the repo before submission.

## Production Hosting

- Deploy the backend to a real HTTPS domain
- Set `apiBaseUrl` in [config.js](/C:/Users/Administrator/Documents/New%20project/config.js) or replace it with environment-driven production config
- Update `capacitor.config.json` with the real production URL

## Authentication

- Add the production web origin to Google OAuth
- Add mobile-specific OAuth client configuration if needed
- Review whether Sign in with Apple is required for iOS release

## Capacitor Setup

- Install Capacitor in the project
- Run `npx cap init` if you prefer tool-generated config
- Add Android platform
- Add iOS platform
- Open native projects in Android Studio and Xcode

## Store Assets

- App icon set
- Splash screen assets
- Android feature graphic
- App Store screenshots for iPhone
- Play Store screenshots for Android

## Store Compliance

- Replace placeholder support URL
- Replace placeholder privacy policy URL
- Add a real support contact
- Review data collection disclosures for both stores

## Technical QA

- Test sign-in on Android and iPhone devices
- Test keyboard overlap on forms
- Test Google auth redirect/webview behavior
- Test progress persistence after reinstall/sign-out/sign-in
- Test offline and weak-network behavior

## Release Accounts

- Apple Developer account
- Google Play Console account
- Bundle identifier / package name finalized
- Signing certificates and release keys created

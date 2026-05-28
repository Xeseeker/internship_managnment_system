# Mobile App Deployment Guide

Your mobile app is built with **React Native (Expo)** and can be deployed to iOS and Android stores.

## Quick Test (No Account Needed)

### Test Immediately with Expo Go

```bash
cd Mobile-App

# Install dependencies
npm install

# Start the app
npm start

# Scan QR code with:
# iOS: built-in Camera app and tap notification
# Android: Expo Go app > Scan QR

# Changes auto-reload as you develop
```

This allows beta testing without Apple Developer or Google Play accounts.

---

## 💰 Option 1: Expo Hosted (Simplest)

If using Expo Go for distribution:

- **Cost**: Free
- **Reach**: Limited (only users with Expo Go app)
- **Time**: 2 minutes

```bash
# Already works!
npm start
# Share the QR code with testers
```

---

## 🍎 Option 2: Apple App Store (Production iOS)

### Prerequisites

- Apple Developer Account ($99/year)
- Mac with Xcode (free but needs macOS)
- Apple ID

### Step 1: Prepare App

```bash
# Configure app for store
# app.json - already has basic config:
{
  "name": "internship-app",
  "slug": "internship-app",
  "version": "1.0.0",
  "ios": {
    "bundleIdentifier": "com.yourcompany.internshipapp",
    "supportsTabletOnly": false,
    "infoPlist": {
      "NSLocationWhenInUseUsageDescription": "...",
      "NSPhotoLibraryUsageDescription": "..."
    }
  }
}
```

### Step 2: Build with EAS

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Create build
eas build --platform ios
# Follows interactive setup for signing

# Returns .ipa file for upload
```

### Step 3: Submit to App Store

```bash
# Use Xcode to sign
open -a Xcode build.ipa

# Or use Transporter app:
# 1. Download Transporter from App Store
# 2. Sign in with Apple ID
# 3. Upload .ipa file
# 4. Wait for review (1-24 hours usually)
```

**App Store Review Guidelines:**

- Category: Education
- Privacy policy required
- Don't collect personal info without permission
- Test on actual device before submission

---

## 🤖 Option 3: Google Play Store (Production Android)

### Prerequisites

- Google Play Developer Account ($25 one-time)
- Google Account
- Budget for ads (optional)

### Step 1: Prepare App

```bash
# Configure app.json:
{
  "name": "internship-app",
  "android": {
    "package": "com.yourcompany.internshipapp",
    "versionCode": 1,
    "permissions": [
      "android.permission.INTERNET",
      "android.permission.CAMERA",
      "android.permission.READ_EXTERNAL_STORAGE"
    ]
  }
}
```

### Step 2: Build with EAS

```bash
eas build --platform android
# Select keystore creation
# Follows setup wizard
# Returns .aab or .apk
```

### Step 3: Create Google Play Store Listing

1. Go to Google Play Console
2. Create new app
3. Fill in store details:
   - App name
   - Description (max 4000 chars)
   - Category: Education
   - Privacy policy link
   - Screenshots (2-8 per language)
   - Feature graphic (1024x500)
   - Icon (512x512)
   - Video trailer (optional)

4. Upload .aab/.apk file
5. Set price (free recommended)
6. Submit for review (~24-48 hours)

**Google Play Requirements:**

- Privacy policy on HTTPS
- Clear data handling disclosure
- Account recovery if needed
- No fake ratings

---

## EAS Managed Build (Recommended for First Release)

### Why Use EAS?

- No need for local build environment
- No macOS required
- Automatic signing
- Easy version management

### Step-by-Step EAS Build

```bash
# 1. Install EAS
npm install -g eas-cli

# 2. Create Expo account (if not already)
expo register

# 3. Login
eas login

# 4. Configure project
eas build:configure
# Follow prompts

# 5. Build for both platforms
eas build --platform ios
eas build --platform android

# 6. Monitor builds
# Go to app.expo.dev or check logs

# 7. Download from URL or:
eas build:list
```

### eas.json Configuration

Create `Mobile-App/eas.json`:

```json
{
  "build": {
    "development": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      },
      "ios": {
        "buildType": "simulator"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "distribution": "store",
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-email@apple.com",
        "appleTeamId": "YOUR_TEAM_ID",
        "appleAppIdentifier": "com.yourcompany.internshipapp"
      },
      "android": {
        "serviceAccount": "path/to/service-account.json",
        "track": "internal"
      }
    }
  }
}
```

### Deploy with EAS Submit

```bash
# Build and automatically submit
eas build --platform ios
eas submit --platform ios --latest
# Follow App Store Connect approval

eas build --platform android
eas submit --platform android --latest
# Automatic to Play Store
```

---

## Manual Local Build (Advanced)

### For iOS (Requires Mac)

```bash
# 1. Install Xcode Command Line Tools
xcode-select --install

# 2. Build with Expo
expo start --bundler=metro

# 3. In Expo dev menu (press i)
# Select "Run in Xcode Simulator"

# 4. Or create .ipa manually
eas build --platform ios --local
```

### For Android (Windows/Mac/Linux)

```bash
# 1. Install Android SDK
# Visit: https://developer.android.com/studio

# 2. Set environment variables
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools

# 3. Create virtual device
android create avd --name "MyDevice" --target android-33 --abi armeabi-v7a

# 4. Start emulator
emulator -avd MyDevice

# 5. Build
eas build --platform android --local
```

---

## Testing Before Store Submission

### Test on Real Devices

**iOS:**

```bash
# Physical device testing
# 1. Connect iPhone/iPad via USB
# 2. Trust the computer
# 3. XCode auto-detects

# TestFlight (Apple's beta testing)
# 1. Build for TestFlight
# 2. Upload to App Store Connect
# 3. Add internal testers
# 4. Share unique link
# 5. Testers use TestFlight app
```

**Android:**

```bash
# Physical device testing
# 1. Connect Android device via USB
# 2. Enable Developer Mode
# 3. Allow USB debugging
# 4. Run: npx react-native run-android

# Google Play Internal Testing
# 1. Upload .aab to Play Console
# 2. Enable internal testing
# 3. Share link with testers
# 4. Testers install from Play Console
```

### Test Checklist

- [ ] App launches without crashing
- [ ] API calls work (check backend URL)
- [ ] Navigation works
- [ ] Images load
- [ ] Forms submit correctly
- [ ] Notifications work (iOS/Android specific)
- [ ] Permissions are requested correctly
- [ ] Offline mode (if implemented)
- [ ] Performance acceptable
- [ ] No console warnings/errors
- [ ] Responsive on different screen sizes
- [ ] Screenshot/home button works

---

## Versioning Best Practices

### app.json

```json
{
  "name": "InternshipApp",
  "version": "1.0.0",
  "ios": {
    "bundleIdentifier": "com.internship.app",
    "supportsTabletOnly": false
  },
  "android": {
    "package": "com.internship.app",
    "versionCode": 1
  }
}
```

### Semantic Versioning

- **Major** (1.0.0) - Breaking changes
- **Minor** (1.1.0) - New features
- **Patch** (1.0.1) - Bug fixes

### Update Before Each Release

```bash
# For version 1.0.1
{
  "version": "1.0.1",
  "android": {
    "versionCode": 2  # Increment for each build
  }
}

# Then rebuild and resubmit
```

---

## Store-Specific Features

### Push Notifications

```javascript
// Register for notifications
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});
```

### App Icon & Splash Screen

```javascript
// app.json
{
  "icon": "./assets/icon.png",  // 1024x1024
  "splash": {
    "image": "./assets/splash.png",  // 1242x2436
    "resizeMode": "contain"
  }
}
```

### Permissions (app.json)

```json
{
  "android": {
    "permissions": [
      "android.permission.INTERNET",
      "android.permission.CAMERA",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE"
    ]
  }
}
```

---

## Publishing Pipeline

```
Local Development
    ↓
    npm start → Test in Expo Go
    ↓
Version Bump (1.0.0 → 1.0.1)
    ↓
eas build (create .ipa and .aab)
    ↓
Internal Testing (TestFlight, Play Store)
    ↓
Fix Issues if Found
    ↓
eas submit (to stores)
    ↓
Store Review (~24-48 hours)
    ↓
Available in App Store & Play Store
    ↓
Monitor crash reports and ratings
```

---

## Troubleshooting

### Build Fails

```bash
# Clear cache
rm -rf node_modules .expo
npm install

# Reinstall EAS
npm install -g eas-cli@latest

# Try again
eas build --platform android
```

### Signing Issues

```bash
# Reset signing credentials
eas credentials
# Select platform
# Choose "Remove credentials"
# Rebuild (will create new ones)
```

### API Not Connecting

```javascript
// Check API URL in code
const API_URL = process.env.REACT_APP_API_URL || 'https://backend.railway.app';

// Add logging
console.log('Connecting to:', API_URL);

// Test with curl from device
curl https://backend.railway.app/health
```

### App Too Large

```bash
# Check what's taking space
npx metro-config view --config metro.config.js

# Optimize by removing unused dependencies
npm install -g depcheck
depcheck .

# Remove unused packages
npm uninstall <package-name>
```

---

## Cost Summary

| Step                      | Cost                          | Required?                   |
| ------------------------- | ----------------------------- | --------------------------- |
| Test with Expo Go         | Free                          | No (optional)               |
| Apple Developer Account   | $99/year                      | Only for iOS App Store      |
| Google Play Account       | $25 one-time                  | Only for Android Play Store |
| EAS Build                 | Free tier (reasonable limits) | No (can build locally)      |
| **Total for both stores** | **$99-124/year**              | Optional                    |

---

## Next Steps

1. **Test Now**: `npm start` and try with Expo Go
2. **For Official Release**: Get developer accounts
3. **Build**: Use EAS (easiest)
4. **Submit**: Follow store-specific guidelines
5. **Monitor**: Check ratings, crashes, user feedback
6. **Update**: New features → new version → resubmit

---

## Resources

- [Expo Docs](https://docs.expo.dev/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [Apple App Store Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)
- [React Native Docs](https://reactnative.dev/)

---

**Ready to deploy?** Start with `npm start` to test internally!

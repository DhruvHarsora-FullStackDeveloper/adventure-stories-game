# Talehop

Project Name: Talehop

Bundle Id / Package Name: com.dateam.talehop

---

## Project Desctiption

Talehop is an offline, ad-free story game for children aged 4–6. They hop from world to world, solve small puzzles and collect badges.

## Prerequisites

**iOS** : XCode(16) onwards

**Android** : Android Studio(Meerkat | 2024.3.1) with gradle(6.2) onwards

**Editor** : Visual Studio Code

## How to Run the Project

1. Open the project directory in to terminal
2. Run and build for either OS

- Run iOS app

  ```bash
  yarn run ios
  ```

  - Run iOS app in preview envrionment

  ```bash
  yarn run ios:preview
  ```

  - Run iOS app in production envrionment

  ```bash
  yarn run ios:prod
  ```

- Run Android app

  ```bash
  yarn run android
  ```

  - Run Android app in preview environment

  ```bash
  yarn run android:preview
  ```

  - Run Android app in production environment

  ```bash
  yarn run android:prod
  ```

- Note: After each change to the `app.config.js` file, you need to run the prebuild command for the corresponding environment.

  ```bash
   yarn prebuild:dev
  ```

  ```bash
   yarn prebuild:preview
  ```

  ```bash
   yarn prebuild:prod
  ```

- Note: Before generating a build in `Android Studio or Xcode`, you need to load the appropriate environment using the following commands. After that, you can proceed with building from Android Studio or Xcode.
  ```bash
   yarn copy-env:dev
  ```
  ```bash
   yarn copy-env:preview
  ```
  ```bash
   yarn copy-env:prod
  ```

## How to generate build

### On Expo's servers (EAS), Android only

| Command | Makes | For |
| --- | --- | --- |
| `yarn eas:preview` | APK | Testing: open the link of the finished build on a phone and install it |
| `yarn eas:production` | AAB | Uploading to Google Play |

- The workflows are in `.eas/workflows/`, the build settings in `eas.json`.
- The preview app has its own ID, so it can be installed next to the store app.
- EAS keeps the signing keys and counts up the version code of the production build.
- `.easignore` replaces `.gitignore` for the upload: add new ignored files to both.
- Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SENTRY_URL` on expo.dev (project, environment variables) if they are needed. `.env` files are not uploaded.

### On your own computer

- To generate a preview release build for your React Native project, follow these steps based on your platform:
  - For Android
    - i.e. Preview release build
    ```bash
     yarn build:android:preview
    ```

    - Note: Generates only an APK file, located at `~/PROJECT_DIR/android/app/build/`.
  - For iOS
    - i.e. Preview release build
    ```bash
     yarn build:ios:preview YOUR-TEAM-ID
    ```

    - To export the IPA, pass `true` as an argument in the build command.
    ```bash
     yarn build:ios:preview YOUR-TEAM-ID true
    ```

    - Note: The IPA and archive will be located at `~/PROJECT_DIR/ios/ios/build`.

- Note: This yarn scripts will lint your code first. If there are no lint errors, then it will run the ios or android app. Otherwise it will show the lint errors in the terminal.

In the output, you'll find options to open the app in a

- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)

## List of all dependencies used in the project with their usage

List all dependencies from the package.json file along with their usage. This list must be updated every time you change/add any dependecy. Here are some examples:

- **Framework:**
  - [expo](https://docs.expo.dev/)

- **State management libraries:**
  - [React Redux](https://react-redux.js.org/), [redux-persist](https://github.com/rt2zz/redux-persist)
- **Middleware libraries:**
  - [Redux Toolkit](https://redux-toolkit.js.org/)

- **Navigation:**
  - [react-navigation](https://github.com/react-navigation/react-navigation), [react-native-gesture-handler](https://github.com/kmagiera/react-native-gesture-handler),
    [react-navigation-stack](https://github.com/react-navigation/stack),
    [react-native-safe-area-context](https://github.com/th3rdwave/react-native-safe-area-context),
    [react-native-screens](https://github.com/software-mansion/react-native-screens)

- **For Api**
  - [apisauce](https://github.com/infinitered/apisauce), [axios](https://github.com/axios/axios)

- **Storage:**
  - [react-native-mmkv](https://github.com/mrousavy/react-native-mmkv)

- **Crash report:**
  - [@sentry/react-native](https://github.com/getsentry/sentry-react-native)

- **For Validations:**
  - [formik](https://github.com/jaredpalmer/formik), [yup](https://github.com/jquense/yup)

- **For Utilities**
  - [lodash](https://lodash.com/), [i18next](https://github.com/i18next/i18next), [react-i18next](https://github.com/i18next/react-i18next), [expo-localization](https://docs.expo.dev/versions/latest/sdk/localization/), [react-native-permissions](https://github.com/zoontek/react-native-permissions)

## Following accounts are used for the mentioned platform

_Mention all the accounts used for various development and deployement platforms. Just email/username should be mentioned but never a password. Make sure this information stays in a private repository. If your repository is public, do not share this kind of private information via readme. Provide another private source. Like a private file on our zoho or a file in Microsoft Teams._

## The game

The app opens on the start screen (`src/modules/story-map`), which leads to the three stories, the badge screen (`src/modules/badges`) and the parent corner. It works offline and needs no account; the sign in and home screens of the template are still there but nothing leads to them.

- `src/stories/magical-forest/LostCrystalStory.ts`, `LittleStarStory.ts`, `SurprisePartyStory.ts` - one whole story each, as data: scenes, lines, routes, camera shots, choices, puzzles and badges
- `src/stories/magical-forest/Places.ts` - where things stand in every scene
- `src/stories/magical-forest/MagicalForest.ts` - the list of stories, each joined to its words, pictures and sounds
- `src/modules/story-player` - plays any story written this way: `story/` runs it, `stage/` moves it, `audio/` speaks it, `components/` draws it
- `src/components/how-to-play` - the spoken How to play guide, opened from the start screen and the pause menu
- `src/redux/story` - progress and settings, saved on the device
- `src/modules/parents` - settings behind a question for grown-ups

### Voices

**The voices are placeholders** made with macOS text to speech and must not be shipped. The words are in `src/translations/en.json` under `lostCrystalLines`, `littleStarLines` and `surprisePartyLines`, and those of the How to play guide under `howToPlay` (recordings in `src/assets/howToPlay`). To use real recordings, replace the `.m4a` files of the same names in `src/assets/magicalForest/audio/<story>`, then refresh the mouth movement (needs ffmpeg):

```bash
node scripts/build-audio.mjs --levels-only
```

### Pictures

Each script in `scripts/art` paints one place into `art-drafts`, for example `node scripts/art/oak.mjs`. Then bring the results into the app and redraw the small pictures:

```bash
node scripts/collect-art.mjs
```

```bash
node scripts/art/icons.mjs
```

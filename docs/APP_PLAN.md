# Talehop: app plan

Updated 26 December 2026. The first release is **The Magical Forest with three finished stories, free**. More worlds come later as updates.

**Goal:** an offline, ad-free story game for ages 4–6, on Google Play first.

## 1. Decisions

| Topic | Decision | Status |
| --- | --- | --- |
| First release | The Magical Forest: 3 stories with 10 phases each, free. No purchases | Built this way |
| Platform | Android phones and tablets first, iPhone later from the same code | From the blueprint |
| Internet, accounts, ads | None | Built this way |
| Pictures | Painted with code by the project's `story-illustrator` agent | Done |
| Voices | Computer voices for now. Must be replaced by recordings before release | **Open** |
| App name | Talehop | Decided 26 December 2026 |
| App icon | Oliver among the worlds (1E). Painted by `scripts/art/app-icons.mjs` | Decided 26 December 2026 |
| App ID | `com.dateam.talehop`. It cannot change once the app is on Google Play | Decided 26 December 2026 |

## 2. What is built

Three stories, each with 10 phases. Every phase ends with its own badge, so there are 30 badges.

| Phase | The Lost Crystal | The Little Lost Star (night) | The Surprise Party (autumn) |
| --- | --- | --- | --- |
| 1 | Wake the flower, explore the entrance | A star falls from the sky | A secret letter for a party |
| 2 | Meet Oliver | Comfort Twinkle: a hug or a song | A letter for each friend |
| 3 | Find three clues | Count five fireflies | Pick the four red apples |
| 4 | Play the song of the flowers | Finish the row of lanterns | Which basket has three? The most? |
| 5 | Mushroom stairs, small to big | Wake the owl, softly or loudly | Finish the row of flags |
| 6 | Cross the river: bridge or stones | Find hidden stardust | Build the cake, big to small |
| 7 | Match three shadows | Light four lamps in the cave | A lid for every box |
| 8 | Put three shapes in the door | Tap the stars from 1 to 5 | Hear it: drum, bell or horn? |
| 9 | Choose who helps Pip | Remember who helped | Light four candles |
| 10 | Bring back the light | Twinkle flies home | Surprise! |

After every phase there is clapping and confetti, and the characters dance.

Around it: a moving start screen with the stories as a stack of cards (swipe left or right to bring the next one to the front). The scene and the sound behind the cards belong to the front story: a forest with trees that shake when tapped, lanterns and jungle sounds; a starry hill with Twinkle, an owl and crickets; a party meadow with balloons, birds and a music box. Oliver and Pip look around the edges, and a button turns the sound off. There is also a badge screen that shows what is earned and what is still to come (tap a badge to play its part again), a spoken How to play guide, a pause menu, and a parent corner behind a multiplication question (sound, subtitles, reset, privacy). Progress is saved on the device. The README explains where each part lives.

## 3. Before it can go on Google Play

1. **Test on a real Android phone**, best a low-cost one. Speed has not been measured there.
2. **Record the voices** and replace the computer ones.
3. **Create the signing keys**: EAS makes them on the first build. Download a backup of the production key. `yarn eas:preview` makes the test APK, `yarn eas:production` the AAB for the store (see README).
4. **Remove Sentry, or stop it sending personal data** (`sendDefaultPii: true`). The parent corner says the app collects nothing.
5. **Remove the camera permission** and the unused sign-in, home, profile and API code from the template.
6. **Watch 3–5 children play** and fix what confuses them.
7. **Publish a privacy policy page** and fill in the store page and forms.

Smaller repairs: `RootLayout.test.tsx` fails because the storage library has no test stand-in, there is no ESLint setup file, and `CLAUDE.md` describes a different folder layout and router.

## 4. Google Play requirements

- **Closed test:** a personal developer account created after 13 November 2023 needs at least 12 testers, opted in for 14 days in a row, before public release. Google's review comes after that.
- **Families policy:** a children's app may not request location or send the advertising ID, and any added library must be allowed in children's apps.
- **Android version:** new apps must target Android 16 (API 36).
- **Privacy:** a privacy policy, the store's data form, and a check of child-privacy law in each launch country. This plan is not legal advice.

## 5. When a story is finished

- [ ] Every path reaches an ending (checked by `yarn test`)
- [ ] Every line has a recording, subtitle and lip-sync
- [ ] Playable from start to finish in airplane mode
- [ ] Closing the app at any point resumes in the same place
- [ ] No text, face or touch area is covered on a small phone, tall phone or tablet
- [ ] Smooth on a low-cost phone
- [ ] Under 30 MB
- [ ] A child aged 4–6 finished it with little help

## 6. Later

The Little Dragon, Journey to Space, The Underwater Mystery and The Lost Treasure from the blueprint. The first three can reuse the find, match and order puzzles; The Lost Treasure needs a new maze puzzle. Purchases, other languages and the iPhone version also come later.

## Sources

- [Google Play Families policies](https://support.google.com/googleplay/android-developer/answer/9893335)
- [Testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Target API level requirements](https://support.google.com/googleplay/android-developer/answer/11926878)

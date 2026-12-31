# Troubleshooting

## Android Emulator Warning on macOS

If you see "can't be opened because it is from an unidentified developer":

1. Go to System Settings > Privacy & Security
2. Click "Open Anyway" next to the Android Emulator warning

## Localhost Backend on Android

```sh
adb reverse tcp:3000 tcp:3000
```

Then use `http://localhost:3000` as your API URL.

## Metro Bundler Issues

```sh
npm start -- --reset-cache
```

## iOS Build Failures

```sh
cd ios && rm -rf Pods Podfile.lock && bundle exec pod install
```

Paths: [`ios/Podfile`](../ios/Podfile), generated `Pods/`, and `Podfile.lock` inside [`ios/`](../ios/).

## Xcode version

CI builds with Xcode 26.3. The app also builds with Xcode 27.3. To install 26.3 next to any other Xcode:

```sh
brew install xcodesorg/made/xcodes
xcodes install 26.3
xcodes select 26.3
```

Xcode 26 doesn't run on macOS 27, so use Xcode 27 there. Xcode 27 runs only on Apple silicon Macs.

If Xcode offers to update the project to its recommended settings, decline: CI still builds with Xcode 26.3.

If the build stops with `cannot execute tool 'metal' due to missing Metal Toolchain`, download it once with `xcodebuild -downloadComponent MetalToolchain`.

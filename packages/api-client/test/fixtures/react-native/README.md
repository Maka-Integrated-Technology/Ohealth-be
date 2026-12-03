# React Native generated-client acceptance

`acceptance.ts` is an executable harness for an Android emulator or connected
device. It uses the device's actual `fetch` implementation and the generated
client against a running development backend. It has **not** been executed in
this workspace because no mobile runtime is available here.

1. Run `npm run api-client:test` in this repository. This checks types only; it
   is not mobile-runtime evidence.
2. Make the development API reachable from the device. For an Android emulator,
   use `http://10.0.2.2:3000` when the backend listens on the host's port 3000.
   For a USB-connected Android device, `adb reverse tcp:3000 tcp:3000` permits
   `http://127.0.0.1:3000`. Use the development app's existing network policy.
3. In a temporary development screen, import `runReactNativeAcceptance` from
   `acceptance.ts`. Call it once with `baseUrl`, a valid refresh credential from
   a disposable development account, and the React Native global `fetch` as
   `fetcher`. Obtain the credential from the app's normal secure session store;
   do not hardcode, print, screenshot, commit or paste it into an issue.
4. Display only the returned three booleans. The harness rotates the refresh
   credential, checks JSON request and response custody, fetches the profile
   with the new bearer token, and verifies a malformed refresh is rejected.
   Discard the disposable account/session after the run.
5. Record the backend commit, generated-client commit, app commit, device or
   emulator model, Android version, command to start the backend, and the three
   booleans in the PR. Keep credentials and response payloads out of evidence.

All three booleans must be `true`. An emulator or connected-device run is the
external acceptance gate; the Node HTTP check and TypeScript fixture cannot
substitute for it.

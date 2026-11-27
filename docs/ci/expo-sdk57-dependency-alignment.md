# Expo SDK 57 dependency alignment and CI recovery

## Failure diagnosis

The failing CI graph mixed SDK 57 with SDK 58 optional peer packages. The log showed:

- `expo@57.0.34` with React Native `0.86.3`;
- `@expo/cli@57.0.35` discovering an `expo-router@58.0.33` peer package;
- that SDK 58 router tree bringing `@expo/ui@58.0.30`, `react-native-reanimated@4.8.0`, and `react-native-worklets@0.14.0`;
- Reanimated 4.8.0 required React Native 0.87–0.89, while this app is on React Native 0.86.3;
- Worklets 0.14.0 was outside the peer range shown for `expo-modules-core@57.0.26`.

The previous v1.2 complete-project ZIP did not include the pinned dependency manifest or overrides; its `package.json` still used ranges such as `expo-router: ~57.0.22` and had no `overrides` block. The fix below is the first packaged version of that correction.

## SDK 57 pins used here

The app remains on Expo SDK 57 and React Native 0.86.3. The selected versions align with Expo's SDK 57 bundled module map:

| Package | Version |
|---|---:|
| `expo` | `57.0.34` |
| `@expo/cli` | `57.0.35` |
| `expo-router` | `57.0.32` |
| `@expo/ui` | `57.0.26` (direct app dependency and override) |
| `react-native` | `0.86.3` |
| `react-native-reanimated` | `4.5.1` |
| `react-native-worklets` | `0.10.1` |

The root manifest pins `@expo/ui` as a direct SDK 57 dependency (the project uses the package) as well as pinning the direct dependencies and overriding `@expo/cli`, `expo-router`, `@expo/ui`, Reanimated and Worklets. This prevents npm from satisfying the Expo CLI / Router optional-peer graph with an SDK 58 router/UI pair. The previous v1.2 archive omitted these direct pins/overrides; this patch package contains them and is intended to replace that earlier archive. `npm` strict peer checking stays enabled; this patch does not use `--force`, `--legacy-peer-deps`, or `--no-strict-peer-deps`.

## CI behavior

1. CI checks the manifest before contacting the npm registry.
2. If the repository still has no `package-lock.json`, CI generates one using strict peer resolution and the pinned manifest.
3. `npm ci` installs from that lockfile with strict peer checking.
4. A lockfile verifier rejects any nested SDK 58 version of the guarded packages.
5. CI runs `npm ls` for the critical Expo/React Native packages and uploads the generated lockfile even if later checks fail.

## Required repository action after the first successful dependency-resolution run

Download the `itcertprep-package-lock` artifact from GitHub Actions and commit the generated `package-lock.json` at the project root. After that, CI will skip lockfile generation and use only `npm ci`, making dependency resolution reproducible across runs. Do not regenerate the lock with `--legacy-peer-deps` or `--force`.

## Verification boundary

The local manifest verifier and synthetic lockfile tests can run without network access. A real npm registry resolution, `npm ci`, Expo Doctor, typecheck, tests and Android build still require the GitHub runner or another machine with registry access. A successful static check is not a claim that the remote dependency installation has passed.

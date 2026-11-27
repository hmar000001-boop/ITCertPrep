#!/usr/bin/env python3
"""Fail fast if the manifest or npm lockfile drifts from Expo SDK 57's module map."""
from __future__ import annotations
import argparse
import json
import sys
from pathlib import Path

EXPECTED = {
    "expo": "57.0.34",
    "@expo/ui": "57.0.26",
    "@expo/cli": "57.0.35",
    "expo-constants": "57.0.25",
    "expo-document-picker": "57.0.3",
    "expo-file-system": "57.0.7",
    "expo-linking": "57.0.14",
    "expo-router": "57.0.32",
    "expo-sqlite": "57.0.7",
    "expo-status-bar": "57.0.1",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-native": "0.86.3",
    "react-native-safe-area-context": "5.7.0",
    "react-native-screens": "4.26.0",
    "react-native-reanimated": "4.5.1",
    "react-native-worklets": "0.10.1",
}
OVERRIDES = {
    "@expo/cli": "57.0.35",
    "expo-router": "57.0.32",
    "@expo/ui": "57.0.26",
    "react-native-reanimated": "4.5.1",
    "react-native-worklets": "0.10.1",
}


def fail(messages: list[str]) -> int:
    for message in messages:
        print(f"ERROR: {message}", file=sys.stderr)
    return 1


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", action="store_true", help="check package.json")
    parser.add_argument("--lockfile", action="store_true", help="check package-lock.json")
    args = parser.parse_args()
    if not args.manifest and not args.lockfile:
        args.manifest = args.lockfile = True

    errors: list[str] = []
    root = Path(__file__).resolve().parents[1]
    manifest_path = root / "package.json"
    manifest = json.loads(manifest_path.read_text())
    all_manifest_deps = {
        **manifest.get("dependencies", {}),
        **manifest.get("devDependencies", {}),
    }

    if args.manifest:
        for name, version in EXPECTED.items():
            actual = all_manifest_deps.get(name)
            if actual != version:
                errors.append(f"package.json must declare {name} exactly as {version}; found {actual!r}")
        overrides = manifest.get("overrides", {})
        for name, version in OVERRIDES.items():
            if overrides.get(name) != version:
                errors.append(f"package.json override {name} must be {version}; found {overrides.get(name)!r}")
        if manifest.get("dependencies", {}).get("expo-router") != "57.0.32":
            errors.append("expo-router must remain on SDK 57; do not use a floating or SDK 58 range")
        if manifest.get("devDependencies", {}).get("@expo/cli") != "57.0.35":
            errors.append("@expo/cli must be explicitly pinned to the version required by expo@57.0.34")
        if manifest.get("packageManager") != "npm@10.9.2":
            errors.append("packageManager must pin npm@10.9.2 to match the CI Node/npm toolchain")

    if args.lockfile:
        lock_path = root / "package-lock.json"
        if not lock_path.exists():
            errors.append("package-lock.json is missing; generate and commit it after a successful strict npm resolution")
        else:
            lock = json.loads(lock_path.read_text())
            packages = lock.get("packages", {})
            if lock.get("lockfileVersion") != 3:
                errors.append(f"package-lock.json must use lockfileVersion 3; found {lock.get('lockfileVersion')!r}")
            root_package = packages.get("", {})
            lock_root_deps = {
                **root_package.get("dependencies", {}),
                **root_package.get("devDependencies", {}),
            }
            for name, version in EXPECTED.items():
                actual = lock_root_deps.get(name)
                if actual != version:
                    errors.append(f"package-lock root must pin {name} to {version}; found {actual!r}")
            names = set(EXPECTED)
            for name in names:
                suffix = f"node_modules/{name}"
                matches = [(path, data.get("version")) for path, data in packages.items()
                           if path == suffix or path.endswith("/" + suffix)]
                expected = OVERRIDES.get(name, EXPECTED.get(name))
                if not matches:
                    errors.append(f"package-lock.json has no installed entry for {name}")
                for path, actual in matches:
                    if actual != expected:
                        errors.append(f"{path} resolves to {actual}; SDK 57 requires {expected}")

    if errors:
        return fail(errors)
    print("Expo SDK 57 dependency contract passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

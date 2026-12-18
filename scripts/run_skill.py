#!/usr/bin/env python3
"""Python runner and input validator for mob-ci-cd-fastlane-signing."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "097",
  "slug": "mob-ci-cd-fastlane-signing",
  "title": "Automating iOS/Android Builds, Code Signing, and Fastlane Releases",
  "description": "Automates reproducible iOS and Android builds, certificate/keystore management, Fastlane lanes, and TestFlight/Play Console deployments in CI/CD.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "CI Provider",
      "detail": "GitHub Actions, Bitrise, CircleCI, or Codemagic."
    },
    {
      "field": "Signing Strategy",
      "detail": "Fastlane Match (git/S3/GCS) + App Store Connect API Key (.p8), Android upload keystore."
    },
    {
      "field": "Release Tracks",
      "detail": "Internal/Staging (Firebase App Distribution/TestFlight) vs Production tracks."
    },
    {
      "field": "Build Flavors",
      "detail": "Dev, Staging, and Production bundle IDs/applicationIds."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Standardize Toolchain and Build Caching",
      "actions": [
        "Pin Xcode, Ruby/Bundler, JDK, and Gradle versions in CI config and .ruby-version / Gemfile.lock.",
        "Cache CocoaPods, Gradle dependencies, and DerivedData/build caches safely by lockfile hash."
      ]
    },
    {
      "stepTitle": "Configure Automated iOS Signing with Match",
      "actions": [
        "Initialize Fastlane Match in readonly: true mode for CI using App Store Connect API Key authentication.",
        "Create a temporary keychain in CI (setup_ci) so builds never hang on macOS keychain prompts."
      ]
    },
    {
      "stepTitle": "Configure Android Release Signing and AAB",
      "actions": [
        "Decode the base64-encoded upload keystore in CI and inject credentials via environment variables in build.gradle.",
        "Build signed Android App Bundles (bundleRelease) and verify Play App Signing compatibility."
      ]
    },
    {
      "stepTitle": "Author Idempotent Fastlane Lanes",
      "actions": [
        "Implement separate lanes for test, build_staging, and deploy_production with explicit build number increments.",
        "Upload dSYMs and mapping.txt to Crashlytics/Sentry automatically after archive/bundle steps."
      ]
    },
    {
      "stepTitle": "Gate Releases with Checks and Dry Runs",
      "actions": [
        "Run lint, unit tests, and security/secret scans before triggering expensive macOS archive jobs.",
        "Verify a full staging release to TestFlight and Play Internal Testing end-to-end."
      ]
    }
  ],
  "rules": [
    "Always pass readonly: true to match() in CI so CI never accidentally revokes or regenerates team certificates.",
    "Prefer App Store Connect API Key (.p8) over Apple ID + 2FA session cookies for unattended CI uploads.",
    "Never commit .keystore, .p12, .p8, or Play Service Account JSON files to version control."
  ],
  "pitfalls": [
    "CI hanging indefinitely on macOS codesign keychain unlock dialogs due to missing setup_ci.",
    "Hardcoding versionCode = 1 or colliding build numbers on parallel branches, causing store upload rejections.",
    "Running Fastlane Match without readonly in CI, overwriting provisioning profiles used by other developers."
  ],
  "checklist": [
    "Deterministic CI workflow files (GitHub Actions / Bitrise) with pinned toolchains.",
    "Fastfile with test, staging, and production lanes + Match readonly setup.",
    "Encrypted secret inventory for iOS ASC API key and Android upload keystore.",
    "Successful automated upload to TestFlight and Google Play Internal Testing."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())

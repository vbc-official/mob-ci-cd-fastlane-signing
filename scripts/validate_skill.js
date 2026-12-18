#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };

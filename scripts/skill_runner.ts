import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}

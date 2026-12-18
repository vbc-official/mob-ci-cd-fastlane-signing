# Automating iOS/Android Builds, Code Signing, and Fastlane Releases (Tự động hóa Build iOS/Android, Ký Mã và Phát hành với Fastlane)

> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-ci-cd-fastlane-signing` | **License:** MIT

- **EN:** Automates reproducible iOS and Android builds, certificate/keystore management, Fastlane lanes, and TestFlight/Play Console deployments in CI/CD.
- **VI:** **Tự động hóa Build iOS/Android, Ký Mã và Phát hành với Fastlane** - Tự động hóa quá trình build iOS và Android tái lập được, quản lý chứng chỉ/keystore, cấu hình Fastlane và đẩy bản phát hành lên TestFlight/Play Console trong CI/CD.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Automating iOS/Android Builds, Code Signing, and Fastlane Releases** (**Tự động hóa Build iOS/Android, Ký Mã và Phát hành với Fastlane**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Setting up GitHub Actions, Bitrise, or Codemagic pipelines for mobile apps.
- Eliminating 'works on my machine' Xcode provisioning profile and certificate errors via Fastlane Match.
- Automating version bumping, changelog generation, and TestFlight/Play Store uploads.

**Sample Prompts (EN / VI):**
- *"Use `mob-ci-cd-fastlane-signing` to execute Automating iOS/Android Builds, Code Signing, and Fastlane Releases for my current project."*
- *"Áp dụng skill `mob-ci-cd-fastlane-signing` (Tự động hóa Build iOS/Android, Ký Mã và Phát hành với Fastlane) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Automating iOS/Android Builds, Code Signing, and Fastlane Releases."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Store iOS certificates and provisioning profiles in an encrypted Match repository or App Store Connect API keys.
- Keep Android release keystore passwords and service account JSON strictly in encrypted CI secrets, never in git.
- Make builds deterministic by pinning Xcode, CocoaPods/SPM, Java, Gradle, and Node/Flutter versions.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **CI Provider** | GitHub Actions, Bitrise, CircleCI, or Codemagic. |
| **Signing Strategy** | Fastlane Match (git/S3/GCS) + App Store Connect API Key (.p8), Android upload keystore. |
| **Release Tracks** | Internal/Staging (Firebase App Distribution/TestFlight) vs Production tracks. |
| **Build Flavors** | Dev, Staging, and Production bundle IDs/applicationIds. |

**Sample JSON Payload (`input.json`):**
```json
{
  "CI Provider": "<GitHub Actions, Bitrise, CircleCI, or Codemagic.>",
  "Signing Strategy": "<Fastlane Match (git/S3/GCS) + App Store Connect >",
  "Release Tracks": "<Internal/Staging (Firebase App Distribution/Test>",
  "Build Flavors": "<Dev, Staging, and Production bundle IDs/applicat>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Standardize Toolchain and Build Caching
  - Pin Xcode, Ruby/Bundler, JDK, and Gradle versions in CI config and .ruby-version / Gemfile.lock.
  - Cache CocoaPods, Gradle dependencies, and DerivedData/build caches safely by lockfile hash.

### Step 2: Configure Automated iOS Signing with Match
  - Initialize Fastlane Match in readonly: true mode for CI using App Store Connect API Key authentication.
  - Create a temporary keychain in CI (setup_ci) so builds never hang on macOS keychain prompts.

### Step 3: Configure Android Release Signing and AAB
  - Decode the base64-encoded upload keystore in CI and inject credentials via environment variables in build.gradle.
  - Build signed Android App Bundles (bundleRelease) and verify Play App Signing compatibility.

### Step 4: Author Idempotent Fastlane Lanes
  - Implement separate lanes for test, build_staging, and deploy_production with explicit build number increments.
  - Upload dSYMs and mapping.txt to Crashlytics/Sentry automatically after archive/bundle steps.

### Step 5: Gate Releases with Checks and Dry Runs
  - Run lint, unit tests, and security/secret scans before triggering expensive macOS archive jobs.
  - Verify a full staging release to TestFlight and Play Internal Testing end-to-end.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Always pass readonly: true to match() in CI so CI never accidentally revokes or regenerates team certificates.
- Prefer App Store Connect API Key (.p8) over Apple ID + 2FA session cookies for unattended CI uploads.
- Never commit .keystore, .p12, .p8, or Play Service Account JSON files to version control.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] CI hanging indefinitely on macOS codesign keychain unlock dialogs due to missing setup_ci.
- [!] Hardcoding versionCode = 1 or colliding build numbers on parallel branches, causing store upload rejections.
- [!] Running Fastlane Match without readonly in CI, overwriting provisioning profiles used by other developers.

### Verification Checklist
- [ ] Deterministic CI workflow files (GitHub Actions / Bitrise) with pinned toolchains.
- [ ] Fastfile with test, staging, and production lanes + Match readonly setup.
- [ ] Encrypted secret inventory for iOS ASC API key and Android upload keystore.
- [ ] Successful automated upload to TestFlight and Google Play Internal Testing.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/mob-ci-cd-fastlane-signing.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\mob-ci-cd-fastlane-signing` (Windows) or `~/.gemini/config/plugins/mob-ci-cd-fastlane-signing` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/mob-ci-cd-fastlane-signing/` into `.agents/skills/mob-ci-cd-fastlane-signing` or `.claude/skills/mob-ci-cd-fastlane-signing`.

### Repository Layout / Cấu trúc tệp
```text
mob-ci-cd-fastlane-signing/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/mob-ci-cd-fastlane-signing/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).

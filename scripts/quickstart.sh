#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="097"
SKILL_SLUG="mob-ci-cd-fastlane-signing"
REPO_URL="https://github.com/vbc-official/mob-ci-cd-fastlane-signing.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "CI Provider" "GitHub Actions, Bitrise, CircleCI, or Codemagic."
  printf '  - %s: %s\n' "Signing Strategy" "Fastlane Match (git/S3/GCS) + App Store Connect API Key (.p8), Android upload keystore."
  printf '  - %s: %s\n' "Release Tracks" "Internal/Staging (Firebase App Distribution/TestFlight) vs Production tracks."
  printf '  - %s: %s\n' "Build Flavors" "Dev, Staging, and Production bundle IDs/applicationIds."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Deterministic CI workflow files (GitHub Actions / Bitrise) with pinned toolchains."
  printf '%s\n' "2. [ ] Fastfile with test, staging, and production lanes + Match readonly setup."
  printf '%s\n' "3. [ ] Encrypted secret inventory for iOS ASC API key and Android upload keystore."
  printf '%s\n' "4. [ ] Successful automated upload to TestFlight and Google Play Internal Testing."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac

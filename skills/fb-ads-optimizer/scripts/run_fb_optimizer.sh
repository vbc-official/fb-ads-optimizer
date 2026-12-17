#!/usr/bin/env bash
set -euo pipefail

SCRIPTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CMD="${1:-plan}"
shift || true

case "${CMD}" in
  plan)
    node "${SCRIPTS_DIR}/build-campaign-plan.cjs" "$@"
    ;;
  optimize)
    node "${SCRIPTS_DIR}/analyze-and-optimize.cjs" "$@"
    ;;
  capi)
    node "${SCRIPTS_DIR}/capi-payload-helper.cjs" "$@"
    ;;
  sync)
    node "${SCRIPTS_DIR}/meta-api-sync.cjs" --dry-run "$@"
    ;;
  *)
    echo "Usage: bash run_fb_optimizer.sh <plan|optimize|capi|sync> [args]"
    exit 1
    ;;
esac

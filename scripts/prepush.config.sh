# This app's settings for scripts/prepush.sh (the template is ks-utility's scripts/prepush.sh):
# what ci.yml runs, for what a round touches. Commands run from the repository root. The Tauri
# project is in shared/. test:dialog needs a Chrome (CI runs it), so it is not in the list.
KOTLIN_PATHS='^$'
KOTLIN_CMDS=()
TS_PATHS='^$'
TS_CMDS=()
TAURI_PATHS='^shared/|^\.github/|^CHANGELOG\.md$'
TAURI_CMDS=(
  "export PATH=\"\$HOME/.cargo/bin:\$PATH\"; cargo test --manifest-path shared/src-tauri/Cargo.toml"
  "export PATH=\"\$HOME/.cargo/bin:\$PATH\"; cargo clippy --manifest-path shared/src-tauri/Cargo.toml --all-targets --features dev -- -D warnings"
  "npm --prefix shared run build"
  "npm --prefix shared run test:lang"
  "npm --prefix shared run test:ui"
  "npm --prefix shared run test:extension"
  "node --test shared/scripts/test/"
  "npm --prefix shared run build:extension:dev"
  "npm --prefix shared run build:extension"
)

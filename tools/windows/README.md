# Windows installer

Go program, standard library only, that installs Qalam for the current user.

- `main.go`: install flow. `win_windows.go`: shell, COM, and message box calls. `fileurl.go`: file URL encoding (tested on any OS).
- `manifest.xml` and `rsrc_windows_*.syso`: the as-invoker manifest. Regenerate with `go run ./genrsrc`; output is deterministic.
- `internal/edgeprofile`: validates the profile folder read from Edge's Local State (read only, 4 MiB cap).
- `payload/Qalam.html`: copied from `dist/index.html` by the build and not committed.

Build both installers with `npm run build:windows` from the repo root. The release build uses `npm run build:windows -- --ci` (runs `npm ci` first); record that exact command in the release notes. Flags for tests: `--quiet` (or `--no-ui`) hides message boxes, `--no-launch` skips opening Edge. No flag changes a path or URL.

Exit codes: 0 installed, 1 failed, or installed with a problem the message names (a shortcut skipped, or Edge did not start), 3 installed but Edge was not found: no shortcuts were made, and the file was opened in the default browser unless `--no-launch` was given.

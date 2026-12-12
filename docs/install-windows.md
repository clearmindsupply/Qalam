# Install on Windows

Everything about the Windows installer: getting it, checking it, running it, updating, removing it, and building it yourself. Back to the [README](../README.md).

The installer is a small program that puts Qalam in your user folder and adds shortcuts. It is unsigned, so Windows and Edge will warn before running it. That is expected for a personal build.

- [Get it](#get-it)
- [Check the file](#check-the-file)
- [Run it](#run-it)
- [If Smart App Control blocks it](#if-smart-app-control-blocks-it)
- [What the installer does](#what-the-installer-does)
- [Which Edge profile it opens](#which-edge-profile-it-opens)
- [Update](#update)
- [Your progress](#your-progress)
- [Uninstall](#uninstall)
- [Build it yourself](#build-it-yourself)

## Get it

Every build so far is a test build: the installers and `Qalam.html` come attached to the message that announces it, with a read-me that lists each file's SHA-256.

No release has been published on the repository's Releases page yet. Once a tested, merged version is, open that page in Edge while signed in to GitHub (the repository is private) and download a file under Assets.

Pick the installer for your PC:

- `Qalam-Setup-x64.exe` for a standard 64-bit Windows PC.
- `Qalam-Setup-arm64.exe` for an ARM64 PC, such as a Surface Pro with a Snapdragon chip.

To check which you have, open Settings, System, About, and read System type. "x64-based processor" means x64. "ARM-based processor" means ARM64.

Edge may say the file is not commonly downloaded: open the downloads list, choose the three dots, Keep, then Show more, then Keep anyway.

## Check the file

The read-me sent with a test build lists a SHA-256 for each file, and so will the notes of a release. In PowerShell, run this, with the name of the file you downloaded:

```
Get-FileHash "$HOME\Downloads\Qalam-Setup-x64.exe" -Algorithm SHA256
```

Compare the result with that list. If it differs, delete the file and do not run it. A match shows only that the file is the one listed for that build.

## Run it

Windows SmartScreen may show "Windows protected your PC": choose More info, then Run anyway. Qalam then installs and opens in its own Edge window. A short message tells you it worked, or what went wrong.

Each new installer is a new file, so the same warnings appear again when you update.

## If Smart App Control blocks it

Smart App Control blocks unsigned programs and has no Run anyway button. Use the fallback:

1. Take `Qalam.html` from the same build message or release, and check its hash with `Get-FileHash`.
2. Save it as `%LOCALAPPDATA%\Qalam\Qalam.html` and open it in Edge.

To make a shortcut by hand:

1. Set the target to `msedge.exe`. The target is usually `"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`.
2. Set the arguments to `--app=` followed by the file URL of that file: `--app=file:///C:/Users/<you>/AppData/Local/Qalam/Qalam.html`, with any space in your user name written as `%20`.
3. Add your Edge profile: in the Edge window that has your progress, open `edge://version` and take the last folder of Profile path (for example `Default` or `Profile 2`). Put `"--profile-directory=<that folder>"` before `--app=` in the arguments.

## What the installer does

It needs no admin rights and no internet. It writes these and nothing else:

- `%LOCALAPPDATA%\Qalam\Qalam.html`, the whole app in one file.
- `Qalam.lnk` in your Start menu Programs folder.
- `Qalam.lnk` on your Desktop.

Both shortcuts run Edge in app mode on `Qalam.html`. If Edge is not found, the installer still writes `Qalam.html`, makes no shortcuts, opens the file in your default browser, and says so.

Apart from reading one profile name (see the next section), it does not open Edge's data, and it never changes Edge's data, settings, or policies. It writes nothing to the registry.

## Which Edge profile it opens

Your progress lives in one Edge profile, so the shortcuts must open that one. At install time the installer reads, and never changes, the name of the profile Edge used last from its `Local State` file, and pins it in both shortcuts and in the first launch (for example `Profile 1`). If it cannot read a valid name, it pins `Default`.

Install right after using Qalam in your normal Edge window.

To check:

1. Open `edge://version` in the Edge window that has your progress and note the last folder of Profile path.
2. Right-click the Qalam shortcut, choose Properties, and look for the same folder after `--profile-directory=` in Target.
3. If they differ, edit that one value in each shortcut.

## Update

1. Before you update, open Settings and choose Save my progress.
2. Get the newer installer: attached to the message for a test build, or, once releases are published, from the Releases page.
3. Close the Qalam window and run it.
4. If your progress does not show after the update, open Settings, choose Load progress, and pick the file you saved.

The installer replaces only `Qalam.html`, using a temporary file in the same folder, and puts the shortcuts back. The address of the app never changes. Other files in the folder are left alone.

## Your progress

Progress, settings, and the review queue are saved in Edge, not in the install folder, so they survive updates and deleting the folder. Other HTML files you open in the same Edge profile can read and change them. [Your data and privacy](data-and-privacy.md) has the details, including backups and your Claude key.

## Uninstall

Delete the `%LOCALAPPDATA%\Qalam` folder and the two `Qalam.lnk` shortcuts. Nothing else was installed.

## Build it yourself

`npm run build:windows` builds the app and both installers into `dist-windows/`, with `SHA256SUMS.txt`. It needs Go 1.24.7 and the normal Node setup. For a release build, run `npm run build:windows -- --ci`, which runs `npm ci` first. See [tools/windows/README.md](../tools/windows/README.md).

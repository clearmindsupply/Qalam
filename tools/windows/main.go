//go:build windows

// Command qalam-setup installs or updates Qalam for the current user.
// It needs no network, no admin rights, and writes no registry values.
package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/hex"
	"errors"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"syscall"

	"qalam-setup/internal/edgeprofile"
)

//go:embed payload/Qalam.html
var payload []byte

// version is set at build time with -ldflags -X main.version=<package version>.
var version = "dev"

const (
	folderName = "Qalam"
	htmlName   = "Qalam.html"
	linkName   = "Qalam.lnk"
	linkDesc   = "Qalam"

	exitOK     = 0
	exitFail   = 1
	exitNoEdge = 3
	msgTitle   = "Qalam setup"
)

type options struct{ quiet, noLaunch bool }

func parseArgs(args []string) options {
	var o options
	for _, a := range args {
		switch a {
		case "--quiet", "--no-ui":
			o.quiet = true
		case "--no-launch":
			o.noLaunch = true
		}
		// Every other argument is ignored. No flag changes a path or URL.
	}
	return o
}

func main() {
	if !initSystemDLLs() {
		os.Exit(exitFail)
	}
	runtime.LockOSThread() // COM apartment calls must stay on one thread
	opts := parseArgs(os.Args[1:])
	msg, code := run(opts)
	if !opts.quiet && msg != "" {
		showMessage(msg, code != exitOK && code != exitNoEdge)
	}
	os.Exit(code)
}

func run(opts options) (string, int) {
	localAppData, err := knownFolder(&folderLocalAppData)
	if err != nil {
		return "Qalam could not find your Local AppData folder. Nothing was changed.", exitFail
	}
	programs, err := knownFolder(&folderPrograms)
	if err != nil {
		return "Qalam could not find your Start menu folder. Nothing was changed.", exitFail
	}
	desktop, err := knownFolder(&folderDesktop)
	if err != nil {
		return "Qalam could not find your Desktop folder. Nothing was changed.", exitFail
	}

	installDir := filepath.Join(localAppData, folderName)
	htmlPath := filepath.Join(installDir, htmlName)
	links := []string{filepath.Join(programs, linkName), filepath.Join(desktop, linkName)}

	// Safety checks before any write.
	if err := check(kindFolder, installDir); err != nil {
		return failText(installDir, err), exitFail
	}
	if err := check(kindHTML, htmlPath); err != nil {
		return failText(htmlPath, err), exitFail
	}
	// A bad shortcut path skips only that shortcut, never the whole install.
	var skipped []string
	var okLinks []string
	for _, l := range links {
		if err := check(kindLink, l); err != nil {
			skipped = append(skipped, l+" ("+err.Error()+")")
			continue
		}
		okLinks = append(okLinks, l)
	}

	if err := writeHTML(installDir, htmlPath); err != nil {
		return failText(htmlPath, err), exitFail
	}

	edge := findEdge()
	if edge == "" {
		// No Edge: no shortcuts, no Local State read. Open the file with the
		// default browser and say what happened.
		opened := false
		if !opts.noLaunch {
			opened = openDefault(htmlPath) == nil
		}
		msg := "Qalam is installed at " + htmlPath + ", but Microsoft Edge was not found, so no shortcuts were made."
		if opened {
			msg += " It was opened in your default browser."
		} else {
			msg += " Open that file in your browser to use it."
		}
		return msg + " Your progress is saved in the browser you use to open it.", exitNoEdge
	}

	profile := edgeprofile.Folder(readLocalState(localAppData))
	url := fileURL(htmlPath)
	// One argument string for the shortcut: the profile token is quoted
	// because "Profile 1" holds a space.
	linkArgs := `"--profile-directory=` + profile + `" --app=` + url

	for _, l := range okLinks {
		if err := makeShortcut(l, edge, linkArgs, installDir); err != nil {
			skipped = append(skipped, l+" ("+err.Error()+")")
		}
	}
	if !opts.noLaunch {
		// Separate arguments: Go quotes the one with a space.
		cmd := exec.Command(edge, "--profile-directory="+profile, "--app="+url)
		if err := cmd.Start(); err != nil {
			msg := "Qalam is installed at " + htmlPath + ", but Edge would not start: " + err.Error() + ". Open Qalam from its shortcut, or open " + htmlPath + " in Edge."
			if len(skipped) > 0 {
				msg += "\n\nThese shortcuts were skipped:\n" + strings.Join(skipped, "\n")
			}
			return msg, exitFail
		}
		_ = cmd.Process.Release()
	}
	if len(skipped) > 0 {
		return "Qalam is installed at " + htmlPath + ", but " + strconv.Itoa(len(skipped)) + " shortcut(s) were skipped:\n\n" + strings.Join(skipped, "\n"), exitFail
	}
	return "Qalam is installed in " + installDir + ". Shortcuts named Qalam are on your Start menu and Desktop. Version " + version + ". If Qalam was already open, close its window and open it again to see the new version.", exitOK
}

// readLocalState does the one read under Edge's data: Edge's Local State,
// read only, at most 4 MiB, closed before anything else happens.
func readLocalState(localAppData string) ([]byte, error) {
	p := filepath.Join(localAppData, "Microsoft", "Edge", "User Data", "Local State")
	f, err := os.Open(p)
	if err != nil {
		return nil, err
	}
	data, err := io.ReadAll(io.LimitReader(f, edgeprofile.MaxBytes+1))
	f.Close()
	return data, err
}

func failText(path string, err error) string {
	return "Qalam could not be installed. " + err.Error() + "\n\nPath: " + path + "\n\nNothing else was changed."
}

// checkAbs validates an absolute path from the shell: volume present, no
// parent element.
func checkAbs(p string) error {
	if filepath.VolumeName(p) == "" || !filepath.IsAbs(p) {
		return errors.New("The folder path is not absolute.")
	}
	for _, part := range strings.Split(filepath.ToSlash(filepath.Clean(p)), "/") {
		if part == ".." {
			return errors.New("The folder path is not valid.")
		}
	}
	return nil
}

// probe reports whether a path exists, with its attributes and reparse tag,
// using FindFirstFile (os.ModeSymlink alone misses junctions).
func probe(p string) (found bool, attrs, tag uint32, err error) {
	p16, err := syscall.UTF16PtrFromString(p)
	if err != nil {
		return false, 0, 0, err
	}
	var fd syscall.Win32finddata
	h, err := syscall.FindFirstFile(p16, &fd)
	if err != nil {
		if errors.Is(err, syscall.ERROR_FILE_NOT_FOUND) || errors.Is(err, syscall.ERROR_PATH_NOT_FOUND) {
			return false, 0, 0, nil
		}
		return false, 0, 0, err
	}
	syscall.FindClose(h)
	return true, fd.FileAttributes, fd.Reserved0, nil
}

// check returns an error when writing to p is not allowed.
func check(kind, p string) error {
	found, attrs, tag, err := probe(p)
	if err != nil {
		return err
	}
	if !found {
		return nil
	}
	if msg := refuse(kind, attrs, tag); msg != "" {
		return errors.New(msg)
	}
	return nil
}

// writeHTML writes the payload to a temp file in the same folder, then
// renames it over Qalam.html. Only the temp file is ever removed.
func writeHTML(dir, dest string) error {
	if _, err := os.Lstat(dir); errors.Is(err, os.ErrNotExist) {
		if err := os.Mkdir(dir, 0o700); err != nil {
			return err
		}
	}
	var r [8]byte
	if _, err := rand.Read(r[:]); err != nil {
		return err
	}
	tmp := dest + ".tmp-" + hex.EncodeToString(r[:])
	f, err := os.OpenFile(tmp, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	fail := func(err error) error {
		f.Close()
		os.Remove(tmp)
		return err
	}
	if _, err := f.Write(payload); err != nil {
		return fail(err)
	}
	if err := f.Sync(); err != nil {
		return fail(err)
	}
	if err := f.Close(); err != nil {
		os.Remove(tmp)
		return err
	}
	if err := os.Rename(tmp, dest); err != nil {
		os.Remove(tmp)
		return err
	}
	return nil
}

func fileExists(p string) bool {
	if !filepath.IsAbs(p) {
		return false
	}
	fi, err := os.Stat(p)
	return err == nil && !fi.IsDir()
}

func findEdge() string {
	const key = `Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe`
	for _, root := range []syscall.Handle{syscall.HKEY_CURRENT_USER, syscall.HKEY_LOCAL_MACHINE} {
		if p := regDefault(root, key); fileExists(p) {
			return p
		}
	}
	rest := `Microsoft\Edge\Application\msedge.exe`
	for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles"} {
		if base := os.Getenv(env); base != "" {
			if p := filepath.Join(base, rest); fileExists(p) {
				return p
			}
		}
	}
	return ""
}

func regDefault(root syscall.Handle, subkey string) string {
	sk, err := syscall.UTF16PtrFromString(subkey)
	if err != nil {
		return ""
	}
	var h syscall.Handle
	if syscall.RegOpenKeyEx(root, sk, 0, syscall.KEY_READ, &h) != nil {
		return ""
	}
	defer syscall.RegCloseKey(h)
	var typ, n uint32
	if syscall.RegQueryValueEx(h, nil, nil, &typ, nil, &n) != nil || n == 0 || typ != syscall.REG_SZ {
		return ""
	}
	buf := make([]uint16, n/2+1)
	n = uint32(len(buf)) * 2
	if syscall.RegQueryValueEx(h, nil, nil, &typ, (*byte)(unsafePtr(&buf[0])), &n) != nil {
		return ""
	}
	s := syscall.UTF16ToString(buf)
	return strings.Trim(s, `"`)
}

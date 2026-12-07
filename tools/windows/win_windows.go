//go:build windows

package main

import (
	"errors"
	"path/filepath"
	"syscall"
	"unsafe"
)

func unsafePtr[T any](p *T) unsafe.Pointer { return unsafe.Pointer(p) }

// kernel32 is a KnownDLL that every Go process already has loaded. Go lists
// it as a system DLL (syscall/zsyscall_windows.go:43), so syscall.LoadDLL
// loads it with LOAD_LIBRARY_SEARCH_SYSTEM32 (runtime/syscall_windows.go:418).
// This is the one NewLazyDLL call with a bare name; the PM's ruling accepts it.
var kernel32 = syscall.NewLazyDLL("kernel32.dll")

const loadLibrarySearchSystem32 = 0x00000800

var sysDLLs = map[string]syscall.Handle{}

// initSystemDLLs is the first statement of main: it restricts the DLL
// search to System32 for everything loaded afterwards. A failure is fatal.
func initSystemDLLs() bool {
	p := kernel32.NewProc("SetDefaultDllDirectories")
	if p.Find() != nil {
		return false
	}
	r, _, _ := p.Call(loadLibrarySearchSystem32)
	return r != 0
}

func sysProc(dll, proc string) (uintptr, error) {
	h, ok := sysDLLs[dll]
	if !ok {
		p, err := syscall.UTF16PtrFromString(dll)
		if err != nil {
			return 0, err
		}
		r, _, e := kernel32.NewProc("LoadLibraryExW").Call(uintptr(unsafe.Pointer(p)), 0, loadLibrarySearchSystem32)
		if r == 0 {
			return 0, e
		}
		h = syscall.Handle(r)
		sysDLLs[dll] = h
	}
	return syscall.GetProcAddress(h, proc)
}

//go:uintptrescapes
func call(dll, proc string, args ...uintptr) (uintptr, error) {
	a, err := sysProc(dll, proc)
	if err != nil {
		return 0, err
	}
	r, _, _ := syscall.SyscallN(a, args...)
	return r, nil
}

type guid struct {
	Data1 uint32
	Data2 uint16
	Data3 uint16
	Data4 [8]byte
}

var (
	folderLocalAppData = guid{0xF1B32785, 0x6FBA, 0x4FCF, [8]byte{0x9D, 0x55, 0x7B, 0x8E, 0x7F, 0x15, 0x70, 0x91}}
	folderPrograms     = guid{0xA77F5D77, 0x2E2B, 0x44C3, [8]byte{0xA6, 0xA2, 0xAB, 0xA6, 0x01, 0x05, 0x4A, 0x51}}
	folderDesktop      = guid{0xB4BFCC3A, 0xDB2C, 0x424C, [8]byte{0xB0, 0x29, 0x7F, 0xE9, 0x9A, 0x87, 0xC6, 0x41}}
	clsidShellLink     = guid{0x00021401, 0, 0, [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
	iidShellLinkW      = guid{0x000214F9, 0, 0, [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
	iidPersistFile     = guid{0x0000010B, 0, 0, [8]byte{0xC0, 0, 0, 0, 0, 0, 0, 0x46}}
)

// knownFolder asks the shell for a per-user folder, so redirected folders
// (for example Desktop under OneDrive) resolve correctly.
func knownFolder(id *guid) (string, error) {
	var out *uint16
	r, err := call("shell32.dll", "SHGetKnownFolderPath", uintptr(unsafe.Pointer(id)), 0, 0, uintptr(unsafe.Pointer(&out)))
	if err != nil {
		return "", err
	}
	if r != 0 || out == nil {
		return "", errors.New("Windows could not find a required folder.")
	}
	s := syscall.UTF16ToString((*[1 << 15]uint16)(unsafe.Pointer(out))[:])
	call("ole32.dll", "CoTaskMemFree", uintptr(unsafe.Pointer(out)))
	if err := checkAbs(s); err != nil {
		return "", err
	}
	return s, nil
}

func showMessage(text string, isError bool) {
	const mbOK, mbIconError, mbIconInfo = 0, 0x10, 0x40
	flags := uintptr(mbOK | mbIconInfo)
	if isError {
		flags = mbOK | mbIconError
	}
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(msgTitle)
	call("user32.dll", "MessageBoxW", 0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags)
}

// openDefault opens a file with its default handler. Used only when Edge
// is missing. The verb is "open"; nothing is elevated.
func openDefault(path string) error {
	v, _ := syscall.UTF16PtrFromString("open")
	p, err := syscall.UTF16PtrFromString(path)
	if err != nil {
		return err
	}
	if hr, _ := call("ole32.dll", "CoInitializeEx", 0, 0x2|0x4); int32(hr) >= 0 {
		defer call("ole32.dll", "CoUninitialize")
	}
	d, _ := syscall.UTF16PtrFromString(filepath.Dir(path))
	r, e := call("shell32.dll", "ShellExecuteW", 0, uintptr(unsafe.Pointer(v)), uintptr(unsafe.Pointer(p)), 0, uintptr(unsafe.Pointer(d)), 1)
	if e != nil {
		return e
	}
	if r <= 32 {
		return errors.New("could not open the file")
	}
	return nil
}

// vtbl calls method idx on a COM object.
//
//go:uintptrescapes
func vtbl(obj unsafe.Pointer, idx int, args ...uintptr) uintptr {
	table := *(*unsafe.Pointer)(obj)
	fn := *(*uintptr)(unsafe.Add(table, idx*int(unsafe.Sizeof(uintptr(0)))))
	r, _, _ := syscall.SyscallN(fn, append([]uintptr{uintptr(obj)}, args...)...)
	return r
}

// makeShortcut writes a .lnk with the target, one arguments string, and a
// working folder, through IShellLinkW and IPersistFile.
func makeShortcut(lnk, target, args, workDir string) error {
	const coinitApartment, clsctxInproc = 0x2, 0x1
	hr, err := call("ole32.dll", "CoInitializeEx", 0, coinitApartment)
	if err != nil {
		return err
	}
	if int32(hr) < 0 && hr != 0x80010106 { // RPC_E_CHANGED_MODE is tolerable
		return errors.New("Windows could not start its shell.")
	}
	if int32(hr) >= 0 {
		defer call("ole32.dll", "CoUninitialize")
	}

	var link unsafe.Pointer
	hr, err = call("ole32.dll", "CoCreateInstance", uintptr(unsafe.Pointer(&clsidShellLink)), 0, clsctxInproc,
		uintptr(unsafe.Pointer(&iidShellLinkW)), uintptr(unsafe.Pointer(&link)))
	if err != nil || int32(hr) < 0 || link == nil {
		return errors.New("Windows could not create a shortcut.")
	}
	defer vtbl(link, 2) // Release

	str := func(s string) *uint16 { p, _ := syscall.UTF16PtrFromString(s); return p }
	if int32(vtbl(link, 20, uintptr(unsafe.Pointer(str(target))))) < 0 { // SetPath
		return errors.New("Windows could not set the shortcut target.")
	}
	if args != "" {
		if int32(vtbl(link, 11, uintptr(unsafe.Pointer(str(args))))) < 0 { // SetArguments
			return errors.New("Windows could not set the shortcut arguments.")
		}
	}
	vtbl(link, 9, uintptr(unsafe.Pointer(str(workDir))))  // SetWorkingDirectory
	vtbl(link, 7, uintptr(unsafe.Pointer(str(linkDesc)))) // SetDescription

	var pf unsafe.Pointer
	if int32(vtbl(link, 0, uintptr(unsafe.Pointer(&iidPersistFile)), uintptr(unsafe.Pointer(&pf)))) < 0 || pf == nil {
		return errors.New("Windows could not save the shortcut.")
	}
	defer vtbl(pf, 2)
	if int32(vtbl(pf, 6, uintptr(unsafe.Pointer(str(lnk))), 1)) < 0 { // Save
		return errors.New("Windows could not save the shortcut.")
	}
	return nil
}

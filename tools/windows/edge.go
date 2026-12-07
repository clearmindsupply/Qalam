package main

import "path/filepath"

// edgeCandidates lists where msedge.exe may be, in the order the installer
// tries them: the App Paths default value under HKLM, then under HKCU, then
// Program Files (x86), then Program Files. Empty values are left out.
//
// HKLM comes first (ruling R-34, red team RT-07): only an administrator or
// the Edge installer can write it, while any program running as the user can
// point the HKCU entry at another exe. HKCU is still tried when HKLM names no
// existing file, for an Edge installed per user.
func edgeCandidates(hklm, hkcu, programFilesX86, programFiles string) []string {
	var out []string
	for _, p := range []string{hklm, hkcu} {
		if p != "" {
			out = append(out, p)
		}
	}
	for _, base := range []string{programFilesX86, programFiles} {
		if base != "" {
			out = append(out, filepath.Join(base, "Microsoft", "Edge", "Application", "msedge.exe"))
		}
	}
	return out
}

// pickEdge returns the first candidate that exists, or "" when none does.
func pickEdge(candidates []string, exists func(string) bool) string {
	for _, p := range candidates {
		if exists(p) {
			return p
		}
	}
	return ""
}

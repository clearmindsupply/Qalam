package main

import (
	"path/filepath"
	"reflect"
	"testing"
)

func TestEdgeOrder(t *testing.T) {
	const (
		hklm = `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
		hkcu = `C:\Users\cal\Downloads\not-edge.exe`
		x86  = `C:\Program Files (x86)`
		pf   = `C:\Program Files`
	)
	x86Edge := filepath.Join(x86, "Microsoft", "Edge", "Application", "msedge.exe")
	pfEdge := filepath.Join(pf, "Microsoft", "Edge", "Application", "msedge.exe")

	if got, want := edgeCandidates(hklm, hkcu, x86, pf), []string{hklm, hkcu, x86Edge, pfEdge}; !reflect.DeepEqual(got, want) {
		t.Fatalf("order: got %q want %q", got, want)
	}
	if got := edgeCandidates("", "", "", ""); len(got) != 0 {
		t.Fatalf("no values: got %q", got)
	}

	all := func(string) bool { return true }
	only := func(ps ...string) func(string) bool {
		return func(p string) bool {
			for _, q := range ps {
				if p == q {
					return true
				}
			}
			return false
		}
	}
	cases := []struct {
		name       string
		hklm, hkcu string
		exists     func(string) bool
		want       string
	}{
		// RT-07: an HKCU entry naming another exe no longer wins over HKLM.
		{"HKLM before HKCU", hklm, hkcu, all, hklm},
		{"HKLM missing file, HKCU used", hklm, hkcu, only(hkcu, x86Edge), hkcu},
		{"no HKLM value, HKCU used", "", hkcu, all, hkcu},
		{"no App Paths, Program Files (x86)", "", "", all, x86Edge},
		{"only Program Files", "", "", only(pfEdge), pfEdge},
		{"nothing exists", hklm, hkcu, only(), ""},
	}
	for _, c := range cases {
		if got := pickEdge(edgeCandidates(c.hklm, c.hkcu, x86, pf), c.exists); got != c.want {
			t.Errorf("%s: got %q want %q", c.name, got, c.want)
		}
	}
}

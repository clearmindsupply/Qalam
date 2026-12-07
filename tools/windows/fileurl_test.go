package main

import "testing"

func TestFileURL(t *testing.T) {
	cases := map[string]string{
		`C:\Users\Jo\AppData\Local\Qalam\Qalam.html`:       "file:///C:/Users/Jo/AppData/Local/Qalam/Qalam.html",
		`C:\Users\Jo Smith\AppData\Local\Qalam\Qalam.html`: "file:///C:/Users/Jo%20Smith/AppData/Local/Qalam/Qalam.html",
		"C:\\Users\\Jos\u00e9 100%\\Qalam.html":            "file:///C:/Users/Jos%C3%A9%20100%25/Qalam.html",
		`C:\Users\A#B\Qalam.html`:                          "file:///C:/Users/A%23B/Qalam.html",
	}
	for in, want := range cases {
		if got := fileURL(in); got != want {
			t.Errorf("fileURL(%q) = %q, want %q", in, got, want)
		}
	}
}

package edgeprofile

import (
	"bytes"
	"errors"
	"testing"
)

func ls(v string) []byte { return []byte(`{"profile":{"last_used":` + v + `}}`) }

func TestFolder(t *testing.T) {
	pad := append(ls(`"Profile 2"`), bytes.Repeat([]byte(" "), 5<<20)...)
	cases := []struct {
		name string
		in   []byte
		want string
	}{
		{"LS-02 empty", []byte{}, "Default"},
		{"LS-03 bad json", []byte(`{`), "Default"},
		{"LS-04 key missing", []byte(`{"profile":{}}`), "Default"},
		{"LS-05 wrong type", ls(`2`), "Default"},
		{"LS-06", ls(`"Profile 2"`), "Profile 2"},
		{"LS-07", ls(`"Default"`), "Default"},
		{"LS-08", []byte(`{"profile":{"last_used":"Profile 37"},"browser":{"x":1}}`), "Profile 37"},
		{"LS-09", ls(`"..\\x"`), "Default"},
		{"LS-10", ls(`"Default --no-sandbox"`), "Default"},
		{"LS-11", ls(`"Profile 2\" --inprivate"`), "Default"},
		{"LS-12", ls(`"Profile 0"`), "Default"},
		{"LS-13", ls(`"Profile 12345"`), "Default"},
		{"LS-14", ls(`"profile 2"`), "Default"},
		{"LS-15a", ls(`" Profile 2"`), "Default"},
		{"LS-15b", ls(`"Profile 2\n"`), "Default"},
		{"LS-16", ls(`"Profile ٢"`), "Default"},
		{"LS-17", ls(`"Default\u0000x"`), "Default"},
		{"LS-18", ls(`"Guest Profile"`), "Default"},
		{"LS-19 padded", pad, "Default"},
		{"Profile 12", ls(`"Profile 12"`), "Profile 12"},
	}
	for _, c := range cases {
		if got := Folder(c.in, nil); got != c.want {
			t.Errorf("%s: got %q want %q", c.name, got, c.want)
		}
	}
	if Folder(ls(`"Profile 2"`), errors.New("x")) != "Default" {
		t.Error("read error must pin Default")
	}
}

// Package edgeprofile picks the Edge profile folder to pin, from the bytes
// of Edge's Local State file. It has no OS-specific code.
package edgeprofile

import (
	"encoding/json"
	"regexp"
)

// MaxBytes is the most the caller may read from Local State.
const MaxBytes = 4 << 20

const fallback = "Default"

var valid = regexp.MustCompile(`^(Default|Profile [1-9][0-9]{0,3})$`)

type localState struct {
	Profile struct {
		LastUsed string `json:"last_used"`
	} `json:"profile"`
}

// Folder returns the validated profile.last_used value, or Default for a
// read error, oversize input, a decode error, or any value that does not
// fully match the pattern. Nothing is trimmed or unescaped first.
func Folder(data []byte, readErr error) string {
	if readErr != nil || len(data) > MaxBytes {
		return fallback
	}
	var s localState
	if err := json.Unmarshal(data, &s); err != nil {
		return fallback
	}
	if valid.MatchString(s.Profile.LastUsed) {
		return s.Profile.LastUsed
	}
	return fallback
}

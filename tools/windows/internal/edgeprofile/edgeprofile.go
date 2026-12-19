// Package edgeprofile picks the Edge profile folder to pin, from the bytes
// of Edge's Local State file. It has no OS-specific code.
package edgeprofile

import (
	"encoding/json"
	"regexp"
	"unicode/utf8"
)

// MaxBytes is the most the caller may read from Local State.
const MaxBytes = 4 << 20

const fallback = "Default"

var valid = regexp.MustCompile(`^(Default|Profile [1-9][0-9]{0,3})$`)

// Folder returns the validated profile.last_used value, or Default for a
// read error, oversize input, a decode error, or any value that does not
// fully match the pattern. Nothing is trimmed or unescaped first.
//
// The decode is as strict as Chromium's reader (red team RT-08): the keys
// "profile" and "last_used" must match exactly, since encoding/json would
// match struct fields in any letter case. Like Chromium, the last of
// duplicate keys wins. Input that is not valid UTF-8, which Chromium's reader
// rejects and encoding/json would repair, gives Default.
func Folder(data []byte, readErr error) string {
	if readErr != nil || len(data) > MaxBytes || !utf8.Valid(data) {
		return fallback
	}
	var top map[string]json.RawMessage
	if json.Unmarshal(data, &top) != nil {
		return fallback
	}
	// A missing key gives a nil RawMessage, which does not decode.
	var profile map[string]json.RawMessage
	if json.Unmarshal(top["profile"], &profile) != nil {
		return fallback
	}
	var lastUsed string
	if json.Unmarshal(profile["last_used"], &lastUsed) != nil {
		return fallback
	}
	if valid.MatchString(lastUsed) {
		return lastUsed
	}
	return fallback
}

package main

import (
	"fmt"
	"strings"
)

// fileURL turns an absolute Windows path into a file:/// URL. Every byte
// outside the RFC 3986 unreserved set, "/" and ":" is percent-encoded
// (UTF-8 for non-ASCII), and backslashes become forward slashes.
func fileURL(winPath string) string {
	p := strings.ReplaceAll(winPath, "\\", "/")
	var b strings.Builder
	b.WriteString("file:///")
	for i := 0; i < len(p); i++ {
		c := p[i]
		switch {
		case c >= 'A' && c <= 'Z', c >= 'a' && c <= 'z', c >= '0' && c <= '9',
			c == '-', c == '.', c == '_', c == '~', c == '/', c == ':':
			b.WriteByte(c)
		default:
			fmt.Fprintf(&b, "%%%02X", c)
		}
	}
	return b.String()
}

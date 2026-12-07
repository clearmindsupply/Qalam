package main

// Reparse tags that a shortcut path must not carry. Other tags, such as
// OneDrive cloud placeholders on a backed-up Desktop, are allowed.
const (
	attrDirectory = 0x10
	attrReparse   = 0x400
	tagSymlink    = 0xA000000C
	tagMountPoint = 0xA0000003
)

// Kinds of path the installer writes to.
const (
	kindFolder = "folder" // <LocalAppData>\Qalam
	kindHTML   = "html"   // Qalam.html
	kindLink   = "link"   // a Qalam.lnk path
)

// refuse decides whether the installer may write to an existing path. attrs
// and tag come from FindFirstFile (Win32finddata.FileAttributes and
// Reserved0). It returns an empty string when writing is allowed, or the
// reason to show.
func refuse(kind string, attrs, tag uint32) string {
	reparse := attrs&attrReparse != 0
	dir := attrs&attrDirectory != 0
	switch kind {
	case kindFolder:
		if reparse {
			return "This folder is a link, so Qalam will not write to it."
		}
		if !dir {
			return "A file is in the way of the Qalam folder."
		}
	case kindHTML:
		if reparse {
			return "This path is a link, so Qalam will not write to it."
		}
		if dir {
			return "A folder is in the way of this file."
		}
	case kindLink:
		if dir {
			return "A folder is in the way of this file."
		}
		if reparse && (tag == tagSymlink || tag == tagMountPoint) {
			return "This path is a link, so Qalam will not write to it."
		}
	}
	return ""
}

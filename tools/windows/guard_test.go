package main

import "testing"

func TestRefuse(t *testing.T) {
	const cloud = 0x9000601A // a OneDrive-style placeholder tag
	cases := []struct {
		name  string
		kind  string
		attrs uint32
		tag   uint32
		want  bool
	}{
		{"plain folder", kindFolder, attrDirectory, 0, false},
		{"folder cloud tag", kindFolder, attrDirectory | attrReparse, cloud, true},
		{"folder junction", kindFolder, attrDirectory | attrReparse, tagMountPoint, true},
		{"folder is a file", kindFolder, 0x20, 0, true},
		{"plain html", kindHTML, 0x20, 0, false},
		{"html cloud tag", kindHTML, 0x20 | attrReparse, cloud, true},
		{"html symlink", kindHTML, 0x20 | attrReparse, tagSymlink, true},
		{"html is a folder", kindHTML, attrDirectory, 0, true},
		{"plain lnk", kindLink, 0x20, 0, false},
		{"lnk cloud placeholder", kindLink, 0x20 | attrReparse, cloud, false},
		{"lnk symlink", kindLink, 0x20 | attrReparse, tagSymlink, true},
		{"lnk mount point", kindLink, 0x20 | attrReparse, tagMountPoint, true},
		{"lnk is a folder", kindLink, attrDirectory, 0, true},
		{"lnk folder with cloud tag", kindLink, attrDirectory | attrReparse, cloud, true},
	}
	for _, c := range cases {
		if got := refuse(c.kind, c.attrs, c.tag) != ""; got != c.want {
			t.Errorf("%s: refused=%v want %v", c.name, got, c.want)
		}
	}
}

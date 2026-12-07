// genrsrc writes the two COFF resource objects (.syso) that embed
// manifest.xml as RT_MANIFEST, one for amd64 and one for arm64. It is a
// stand-in for windres, which cannot target ARM64 here. Output is
// deterministic. Run: go run ./genrsrc (from tools/windows).
package main

import (
	"bytes"
	"encoding/binary"
	"os"
)

func build(machine, reloc uint16, manifest []byte) []byte {
	le := binary.LittleEndian
	var rs bytes.Buffer
	w := func(v any) { binary.Write(&rs, le, v) }
	dir := func(entries uint16) { w(uint32(0)); w(uint32(0)); w(uint32(0)); w(uint16(0)); w(entries) }
	dir(1) // root: type
	w(uint32(24))
	w(uint32(0x80000000 | 24))
	dir(1) // name
	w(uint32(1))
	w(uint32(0x80000000 | 48))
	dir(1) // language
	w(uint32(1033))
	w(uint32(72))
	w(uint32(88)) // data entry RVA field, relocated; value is the section offset (offset 72)
	w(uint32(len(manifest)))
	w(uint32(0))
	w(uint32(0))
	rs.Write(manifest)
	for rs.Len()%4 != 0 {
		rs.WriteByte(0)
	}
	rsrc := rs.Bytes()

	const hdr, secHdr = 20, 40
	dataOff := uint32(hdr + secHdr)
	relocOff := dataOff + uint32(len(rsrc))
	symOff := relocOff + 10

	var out bytes.Buffer
	o := func(v any) { binary.Write(&out, le, v) }
	o(machine)
	o(uint16(1))
	o(uint32(0))
	o(symOff)
	o(uint32(1))
	o(uint16(0))
	o(uint16(0))
	name := [8]byte{'.', 'r', 's', 'r', 'c'}
	o(name)
	o(uint32(0))
	o(uint32(0))
	o(uint32(len(rsrc)))
	o(dataOff)
	o(relocOff)
	o(uint32(0))
	o(uint16(1))
	o(uint16(0))
	o(uint32(0x40000040)) // 1 reloc; initialized data, readable
	out.Write(rsrc)
	o(uint32(72 + 0)) // reloc at the data entry's RVA field
	o(uint32(0))
	o(reloc)
	// symbol table: the .rsrc section symbol
	o(name)
	o(uint32(0))
	o(int16(1))
	o(uint16(0))
	o(uint8(3))
	o(uint8(0))
	o(uint32(4)) // empty string table
	return out.Bytes()
}

func main() {
	m, err := os.ReadFile("manifest.xml")
	if err != nil {
		panic(err)
	}
	must := func(e error) {
		if e != nil {
			panic(e)
		}
	}
	must(os.WriteFile("rsrc_windows_amd64.syso", build(0x8664, 3, m), 0o644)) // IMAGE_REL_AMD64_ADDR32NB
	must(os.WriteFile("rsrc_windows_arm64.syso", build(0xAA64, 2, m), 0o644)) // IMAGE_REL_ARM64_ADDR32NB
}

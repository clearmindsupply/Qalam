# Dump every value of every table of a SQLite copy into one file, for the scanner.
# Usage: python3 -I sqldump.py <db copy> <out>
import sqlite3
import sys

db, out = sys.argv[1], sys.argv[2]
con = sqlite3.connect(db)
con.text_factory = bytes
with open(out, 'wb') as f:
    for (name,) in con.execute("select name from sqlite_master where type='table'"):
        t = name.decode('utf-8', 'replace')
        try:
            rows = con.execute('select * from "%s"' % t.replace('"', '""'))
        except Exception:
            continue
        for row in rows:
            for v in row:
                if isinstance(v, (bytes, bytearray)):
                    f.write(b'\n' + bytes(v))
                elif v is not None:
                    f.write(b'\n' + str(v).encode())
con.close()

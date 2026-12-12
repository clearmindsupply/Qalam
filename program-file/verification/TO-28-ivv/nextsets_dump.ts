import { writeFileSync } from 'node:fs';
import { courseWords } from '/home/claude/wt/TO-28/tests/spike/course-words';
writeFileSync('/tmp/ivv-to28/nextsets.json', JSON.stringify(courseWords().nextSets));

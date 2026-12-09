
import {
  compareText,
  compareLists,
} from "./importDiff";

const lessonResult = compareText(
  "കേരളം\n1957 നവംബർ 1\nതിരുവനന്തപുരം",
  "കേരളം\n1956 നവംബർ 1\nതിരുവനന്തപുരം"
);

console.log(
  "Lesson comparison:",
  lessonResult
);

console.assert(
  lessonResult.hasChanges,
  "Expected lesson changes"
);

console.assert(
  lessonResult.added === 1,
  "Expected one added line"
);

console.assert(
  lessonResult.removed === 1,
  "Expected one removed line"
);

const notesResult = compareLists(
  ["Note 1", "Note 2"],
  ["Note 1", "Note 3"]
);

console.assert(
  notesResult.added === 1,
  "Expected one added note"
);

console.assert(
  notesResult.removed === 1,
  "Expected one removed note"
);

const unchangedResult = compareText(
  "Same lesson",
  "Same lesson"
);

console.assert(
  !unchangedResult.hasChanges,
  "Identical content must not show changes"
);

console.log(
  "Comparison checks finished."
);

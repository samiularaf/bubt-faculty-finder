import type { Faculty } from "../data/faculty";

// Escape text values according to the vCard 3.0 format.
function escapeVCardText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

export function createFacultyVCard(faculty: Faculty) {
  const name = escapeVCardText(faculty.name);
  const notes = [
    faculty.room && `Room: ${faculty.room}`,
    faculty.designation && `Designation: ${faculty.designation}`,
  ].filter(Boolean).join("\n");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${name}`,
    `N:${name};;;;`,
    ...(faculty.phone ? [`TEL;TYPE=VOICE:${escapeVCardText(faculty.phone)}`] : []),
    ...(faculty.email ? [`EMAIL;TYPE=INTERNET:${escapeVCardText(faculty.email)}`] : []),
    ...(notes ? [`NOTE:${escapeVCardText(notes)}`] : []),
    "END:VCARD",
    "",
  ].join("\r\n");
}

export function saveFacultyContact(faculty: Faculty) {
  const file = new Blob([createFacultyVCard(faculty)], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${faculty.code.replace(/[^a-zA-Z0-9_-]/g, "_") || "faculty"}.vcf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Leave time for mobile browsers to open the generated file.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

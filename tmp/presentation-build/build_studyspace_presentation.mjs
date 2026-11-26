import fs from 'node:fs/promises';
import { Presentation, PresentationFile } from '@oai/artifact-tool';

const ROOT = '/Users/boldbikash/Desktop/Frontend/study_room_booking';
const OUT = `${ROOT}/output/presentation/StudySpace_TU_Project_Presentation.pptx`;
const PREVIEW = `${ROOT}/tmp/presentation-build/rendered`;
const A = `${ROOT}/tmp/pdfs`;
const S = `${A}/studyspace-screens`;

const C = {
  navy: '#14213D', violet: '#573EF4', sky: '#1C9BEF', mint: '#00A36C',
  pale: '#F6F7FC', soft: '#EEF0FF', white: '#FFFFFF', ink: '#162033',
  muted: '#62718A', line: '#D9DEEA', orange: '#F47A20'
};
const sourceNote = '[Sources]\\n- StudySpace project source and finalized TU-style lab report, 2026.\\n- User-supplied authentic StudySpace and eSewa sandbox screenshots.';

async function writeBlob(path, blob) {
  await fs.writeFile(path, new Uint8Array(await blob.arrayBuffer()));
}
function rect(slide, x, y, w, h, fill, radius = 0, line = 'none') {
  return slide.shapes.add({ geometry: radius ? 'roundRect' : 'rect', position: { left: x, top: y, width: w, height: h }, fill, line: { style: 'solid', fill: line, width: line === 'none' ? 0 : 1 }, borderRadius: radius || undefined });
}
function text(slide, value, x, y, w, h, opts = {}) {
  const shape = slide.shapes.add({ geometry: 'textbox', position: { left: x, top: y, width: w, height: h }, fill: 'none', line: { style: 'solid', fill: 'none', width: 0 } });
  shape.text = value;
  shape.text.style = { fontSize: opts.size ?? 22, bold: opts.bold ?? false, color: opts.color ?? C.ink, alignment: opts.align ?? 'left', italic: opts.italic ?? false };
  return shape;
}
async function image(slide, path, x, y, w, h, alt, fit = 'cover') {
  const blob = await fs.readFile(path);
  return slide.images.add({ blob, contentType: 'image/png', alt, fit, position: { left: x, top: y, width: w, height: h }, geometry: 'roundRect', borderRadius: 'rounded-2xl' });
}
function label(slide, value, x, y, w, fill = C.soft, color = C.violet) {
  const shape = rect(slide, x, y, w, 30, fill, 15, 'none');
  shape.text = value;
  shape.text.style = { fontSize: 12, bold: true, color, alignment: 'center' };
  return shape;
}
function footer(slide, number) {
  text(slide, 'StudySpace | Triton International College', 64, 682, 430, 18, { size: 11, color: C.muted });
  text(slide, String(number).padStart(2, '0'), 1160, 680, 56, 20, { size: 12, color: C.violet, bold: true, align: 'right' });
}
function addNotes(slide, extra = '') {
  slide.speakerNotes.textFrame.setText(`${sourceNote}${extra ? `\\n${extra}` : ''}`);
  slide.speakerNotes.setVisible(true);
}
function title(slide, heading, sub, num) {
  rect(slide, 0, 0, 1280, 720, C.pale);
  rect(slide, 0, 0, 18, 720, C.violet);
  label(slide, 'STUDYSPACE PROJECT', 66, 52, 176);
  text(slide, heading, 64, 103, 790, 92, { size: 35, bold: true });
  if (sub) text(slide, sub, 64, 205, 790, 35, { size: 16, color: C.muted });
  footer(slide, num);
}

async function main() {
  await fs.mkdir(PREVIEW, { recursive: true });
  const p = Presentation.create({ slideSize: { width: 1280, height: 720 } });

  // 1. Cover
  { const s = p.slides.add();
    rect(s, 0, 0, 1280, 720, C.pale);
    rect(s, 0, 0, 465, 720, C.navy);
    rect(s, 56, 64, 9, 498, C.sky);
    await image(s, `${A}/tu_logo.png`, 88, 78, 116, 138, 'Official Tribhuvan University logo', 'contain');
    text(s, 'TRIBHUVAN UNIVERSITY', 88, 238, 300, 28, { size: 15, bold: true, color: C.white });
    text(s, 'Faculty of Humanities and Social Science', 88, 278, 315, 44, { size: 18, color: '#D7DDF5' });
    text(s, 'Triton International College', 88, 331, 300, 30, { size: 18, color: '#D7DDF5' });
    label(s, 'LAB REPORT PRESENTATION', 528, 94, 212, '#E7E3FF', C.violet);
    text(s, 'StudySpace', 528, 182, 620, 78, { size: 58, bold: true, color: C.navy });
    text(s, 'Study Room Booking System', 532, 271, 560, 46, { size: 30, color: C.muted });
    rect(s, 532, 358, 620, 2, C.line);
    text(s, 'Presented by', 532, 404, 210, 26, { size: 16, color: C.muted });
    text(s, 'Bikash Baral', 532, 438, 360, 42, { size: 30, bold: true });
    text(s, 'Semester: Sem BCA', 532, 493, 310, 28, { size: 18, color: C.muted });
    text(s, 'MIS and E-Business', 532, 566, 310, 26, { size: 16, color: C.violet, bold: true });
    addNotes(s);
  }

  // 2. Context
  { const s = p.slides.add(); title(s, 'Shared rooms need a clearer booking process', 'StudySpace replaces informal booking with searchable rooms, structured requests, and clear status records.', 2);
    text(s, 'The challenge', 70, 255, 310, 32, { size: 25, bold: true });
    const bullets = ['Unclear room availability', 'Risk of double booking', 'Slow approval and tracking', 'Payment status scattered across messages'];
    bullets.forEach((b, i) => { rect(s, 72, 315 + i * 66, 14, 14, i === 3 ? C.mint : C.violet, 7); text(s, b, 104, 302 + i * 66, 405, 40, { size: 22 }); });
    await image(s, `${S}/evidence-06-rooms.png`, 620, 242, 555, 358, 'StudySpace room browsing screen');
    label(s, 'ONE SOURCE OF TRUTH', 774, 620, 188, '#DCFCE7', C.mint);
    addNotes(s);
  }

  // 3. Objectives
  { const s = p.slides.add(); title(s, 'Booking works for both students and administrators', 'The design combines discovery, controlled booking, and payment-aware administration.', 3);
    const cols = [
      ['Discover', 'Search by building, room type, capacity and price.', C.sky],
      ['Reserve', 'Request a time slot with attendee and purpose details.', C.violet],
      ['Manage', 'Review requests, payment status and room records.', C.mint]
    ];
    cols.forEach((item, i) => { const x = 70 + i * 375; rect(s, x, 290, 326, 235, C.white, 22, C.line); rect(s, x, 290, 326, 9, item[2]); text(s, item[0], x + 30, 338, 250, 38, { size: 28, bold: true }); text(s, item[1], x + 30, 397, 260, 78, { size: 20, color: C.muted }); });
    text(s, 'Goal: improve access to study spaces while preserving reliable operational information.', 122, 579, 1020, 38, { size: 24, color: C.navy, bold: true, align: 'center' });
    addNotes(s);
  }

  // 4. Architecture
  { const s = p.slides.add(); title(s, 'Separated layers keep the interface, rules, and data aligned', 'React presents the experience; the Express API applies business rules; MongoDB persists controlled records.', 4);
    const nodes = [
      ['Students & Admin', 'Browser interface', C.sky], ['React + TypeScript', 'Pages and forms', C.violet], ['Express API', 'Validation and roles', C.navy], ['MongoDB', 'Users, rooms, bookings', C.mint]
    ];
    const shapes = [];
    nodes.forEach((n, i) => { const x = 82 + i * 287; const sh = rect(s, x, 334, 226, 142, C.white, 20, C.line); rect(s, x, 334, 226, 9, n[2]); text(s, n[0], x + 22, 374, 185, 32, { size: 22, bold: true }); text(s, n[1], x + 22, 421, 185, 24, { size: 16, color: C.muted }); shapes.push(sh); });
    for (let i = 0; i < shapes.length - 1; i++) s.shapes.connect(shapes[i], shapes[i + 1], { kind: 'straight', fromSide: 'right', toSide: 'left', line: { style: 'solid', fill: C.violet, width: 2 }, head: { type: 'triangle', width: 'sm', length: 'sm' } });
    text(s, 'eSewa sandbox is initiated through a server-generated signed payment payload.', 180, 558, 920, 30, { size: 20, color: C.muted, align: 'center' });
    addNotes(s);
  }

  // 5. Student booking
  { const s = p.slides.add(); title(s, 'Students find rooms, request time, and track payment', 'The interface presents room information and keeps each booking linked to a clear payment state.', 5);
    await image(s, `${S}/evidence-06-rooms.png`, 64, 246, 555, 336, 'Room browsing screen');
    await image(s, `${S}/evidence-04-student-payment.png`, 660, 246, 555, 336, 'Student booking detail showing paid eSewa status');
    text(s, 'Browse and filter suitable spaces', 140, 610, 400, 26, { size: 19, bold: true, align: 'center' });
    text(s, 'Track the booking and payment result', 735, 610, 400, 26, { size: 19, bold: true, align: 'center' });
    addNotes(s);
  }

  // 6. eSewa integration
  { const s = p.slides.add(); title(s, 'eSewa creates a traceable payment step', 'The app sends a signed sandbox payment payload; the booking remains pending until administrator confirmation.', 6);
    await image(s, `${S}/evidence-01-esewa-confirmation.png`, 64, 246, 592, 338, 'eSewa sandbox confirmation page');
    const steps = [['1', 'Create booking request'], ['2', 'Initiate signed eSewa payment'], ['3', 'Record payment status'], ['4', 'Administrator confirms booking']];
    steps.forEach((it, i) => { const y = 266 + i * 76; rect(s, 710, y, 42, 42, C.violet, 21); text(s, it[0], 710, y + 9, 42, 20, { size: 16, bold: true, color: C.white, align: 'center' }); text(s, it[1], 774, y + 6, 350, 36, { size: 22, bold: i === 3, color: i === 3 ? C.mint : C.ink }); });
    addNotes(s);
  }

  // 7. Admin controls
  { const s = p.slides.add(); title(s, 'Administrators review payment and confirm booking', 'Role-based administration makes the request lifecycle visible without changing student-owned details.', 7);
    await image(s, `${S}/evidence-03-admin-request.png`, 64, 246, 550, 330, 'Administrator booking request review');
    await image(s, `${S}/evidence-05-admin-payment.png`, 664, 246, 550, 330, 'Administrator confirmation screen');
    text(s, 'Review the reservation details', 150, 608, 380, 26, { size: 19, bold: true, align: 'center' });
    text(s, 'Mark payment received and confirm', 740, 608, 420, 26, { size: 19, bold: true, align: 'center' });
    addNotes(s);
  }

  // 8. Timeline
  { const s = p.slides.add(); title(s, 'July-August 2026: development to verification', 'The report timeline uses July for core development and August for integration and verification.', 8);
    rect(s, 118, 409, 1035, 5, C.line);
    const milestones = [
      ['July 2026', 'Core development', 'Requirements, data models, API routes and interface pages.', C.violet],
      ['August 2026', 'Integration', 'Route protection, payment initiation and administrator workflow.', C.sky],
      ['August 2026', 'Verification', 'End-to-end testing and authentic interface evidence capture.', C.mint]
    ];
    milestones.forEach((m, i) => { const x = 150 + i * 355; rect(s, x, 390, 28, 28, m[3], 14); text(s, m[0], x, 276, 270, 32, { size: 25, bold: true, color: m[3] }); text(s, m[1], x, 326, 270, 32, { size: 22, bold: true }); text(s, m[2], x, 448, 265, 65, { size: 18, color: C.muted }); });
    addNotes(s);
  }

  // 9. Verification evidence
  { const s = p.slides.add(); title(s, 'Testing validates booking and payment workflows', 'The evidence includes UI captures, sandbox payment confirmation, and delivery of a payment-received notification.', 9);
    await image(s, `${S}/evidence-02-payment-email.png`, 64, 246, 660, 362, 'Payment received email shown in a test inbox');
    text(s, 'Verification summary', 786, 264, 320, 34, { size: 25, bold: true });
    const checks = ['Public pages captured from the running application', 'eSewa sandbox payment confirmation captured', 'Payment-received email captured in the test inbox', 'Administrator payment and booking actions captured'];
    checks.forEach((c, i) => { rect(s, 790, 329 + i * 64, 15, 15, C.mint, 7); text(s, c, 828, 314 + i * 64, 360, 48, { size: 18, color: C.ink }); });
    addNotes(s);
  }

  // 10. Close
  { const s = p.slides.add();
    rect(s, 0, 0, 1280, 720, C.navy);
    rect(s, 0, 0, 1280, 10, C.sky);
    await image(s, `${A}/tu_logo.png`, 78, 86, 95, 113, 'Official Tribhuvan University logo', 'contain');
    label(s, 'CONCLUSION', 220, 90, 125, '#25375C', '#C8D6FF');
    text(s, 'StudySpace makes shared study spaces easier to find, request, and manage.', 218, 176, 900, 110, { size: 43, bold: true, color: C.white });
    const next = ['Calendar-based availability view', 'Utilisation reports by room and period', 'Reminder notifications for upcoming reservations', 'Payment reconciliation and refund workflow'];
    next.forEach((n, i) => { rect(s, 225 + (i % 2) * 450, 370 + Math.floor(i / 2) * 78, 12, 12, C.sky, 6); text(s, n, 260 + (i % 2) * 450, 354 + Math.floor(i / 2) * 78, 340, 38, { size: 20, color: '#E7ECFF' }); });
    text(s, 'Thank you', 218, 590, 360, 42, { size: 29, bold: true, color: '#C8D6FF' });
    text(s, 'Bikash Baral | Triton International College', 218, 641, 600, 22, { size: 15, color: '#AAB7D8' });
    addNotes(s);
  }

  for (const [i, slide] of p.slides.items.entries()) {
    await writeBlob(`${PREVIEW}/slide-${String(i + 1).padStart(2, '0')}.png`, await p.export({ slide, format: 'png', scale: 1 }));
  }
  await writeBlob(`${PREVIEW}/montage.webp`, await p.export({ format: 'webp', montage: true, scale: 1 }));
  const pptx = await PresentationFile.exportPptx(p);
  await pptx.save(OUT);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });

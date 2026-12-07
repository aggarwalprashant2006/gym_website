import { jsPDF } from 'jspdf';
import { fmtD, fmtM, rs, shiftMonth } from './format';

export function monthReport(ym, payments = [], members = [], leads = []) {
  const paid = payments.filter((p) => !p.status || p.status === 'PAID');
  const pays = paid.filter((p) => String(p.date).startsWith(ym));
  const prevTotal = paid
    .filter((p) => String(p.date).startsWith(shiftMonth(ym, -1)))
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const sum = (arr) => arr.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const cash = sum(pays.filter((p) => p.mode !== 'online'));
  const online = sum(pays.filter((p) => p.mode === 'online'));
  const total = sum(pays);

  const today = new Date().toISOString().slice(0, 10);
  const active = members.filter((m) => m.validTill && m.validTill >= today).length;
  const tm = members.length;
  const pct = tm ? Math.round((active * 100) / tm) : 0;
  const ls = leads.filter((l) => String(l.createdAt || '').startsWith(ym));

  return {
    pays,
    cash,
    online,
    total,
    count: pays.length,
    change: prevTotal ? Math.round(((total - prevTotal) * 100) / prevTotal) : null,
    payers: new Set(pays.map((p) => p.memberId)).size,
    newMembers: members.filter((m) => String(m.joinDate || m.createdAt || '').startsWith(ym)).length,
    active,
    totalMembers: tm,
    activePct: pct,
    expired: tm - active,
    trials: ls.filter((l) => l.type === 'TRIAL').length,
    contacts: ls.filter((l) => l.type === 'CONTACT').length,
    grade: !tm ? '—' : pct >= 80 ? 'A' : pct >= 60 ? 'B' : pct >= 40 ? 'C' : 'D',
  };
}

export function downloadReceiptPDF(p, gym = {}, members = []) {
  const m = members.find((x) => x.id === p.memberId) || {};
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  doc.setFillColor(200, 32, 47);
  doc.rect(0, 0, 148, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(String(gym.name || 'Gym').toUpperCase(), 12, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(String(gym.address || '').slice(0, 90), 12, 21);
  doc.text('Phone: ' + (gym.ownerPhone || ''), 12, 26);
  doc.setTextColor(20, 20, 20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('FEE RECEIPT', 12, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Receipt No: ' + (p.receiptNo || p.id), 136, 42, { align: 'right' });

  const rows = [
    ['Member', p.memberName || m.name || ''],
    ['Mobile', m.phone || ''],
    ['Payment Date', fmtD(p.date)],
    ['Plan', `${p.months} month${p.months > 1 ? 's' : ''}`],
    ['Payment Mode', p.mode === 'online' ? 'Online (UPI)' : 'Cash / Offline'],
    ...(p.utr ? [['UPI Ref / UTR', p.utr]] : []),
    ['Valid Until', fmtD(p.validTill)],
  ];
  let y = 54;
  rows.forEach(([k, v]) => {
    doc.setTextColor(110, 110, 110);
    doc.text(k, 12, y);
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.text(String(v), 60, y);
    doc.setFont('helvetica', 'normal');
    doc.setDrawColor(225, 225, 225);
    doc.line(12, y + 3, 136, y + 3);
    y += 10;
  });

  doc.setFillColor(238, 240, 242);
  doc.rect(12, y, 124, 16, 'F');
  doc.setFontSize(11);
  doc.text('Amount Paid', 16, y + 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(rs(p.amount), 132, y + 10.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Computer-generated receipt. No signature required.', 12, 196);
  doc.save(`receipt-${p.receiptNo || p.id}.pdf`);
}

export function downloadReportPDF(ym, gym = {}, payments = [], members = [], leads = []) {
  const r = monthReport(ym, payments, members, leads);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFillColor(44, 62, 87);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(String(gym.name || 'Gym').toUpperCase(), 14, 15);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Monthly Report Card: ' + fmtM(ym), 14, 24);
  doc.setFontSize(40);
  doc.setFont('helvetica', 'bold');
  doc.text(r.grade, 192, 24, { align: 'right' });

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(10);
  const rows = [
    ['Cash Collection', rs(r.cash)],
    ['Online Collection', rs(r.online)],
    ['Grand Total', rs(r.total)],
    ['Transactions', String(r.count)],
    ['vs Previous Month', r.change == null ? '—' : (r.change >= 0 ? '+' : '') + r.change + '%'],
    ['Paying Members', String(r.payers)],
    ['New Members', String(r.newMembers)],
    ['Active Members (Today)', `${r.active} / ${r.totalMembers} (${r.activePct}%)`],
    ['Expired (Today)', String(r.expired)],
    ['Free Trial Enquiries', String(r.trials)],
    ['Contact Enquiries', String(r.contacts)],
  ];
  let y = 46;
  rows.forEach(([k, v]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(k, 14, y);
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.text(v, 196, y, { align: 'right' });
    doc.setDrawColor(225, 225, 225);
    doc.line(14, y + 3, 196, y + 3);
    y += 10;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.text('Grade guide: A = 80%+ active members, B = 60%+, C = 40%+, D = below 40%.', 14, y);
  if (r.pays.length) {
    y += 12;
    doc.setFontSize(12);
    doc.text('Transactions', 14, y);
    y += 7;
    doc.setFontSize(9);
    r.pays.slice(0, 30).forEach((p) => {
      doc.setFont('helvetica', 'normal');
      doc.text(fmtD(p.date), 14, y);
      doc.text(String(p.memberName || '').slice(0, 34), 44, y);
      doc.text(p.mode === 'online' ? 'Online' : 'Cash', 130, y);
      doc.text(rs(p.amount), 196, y, { align: 'right' });
      y += 6;
      if (y > 285) {
        doc.addPage();
        y = 20;
      }
    });
  }
  doc.save(`report-${ym}.pdf`);
}

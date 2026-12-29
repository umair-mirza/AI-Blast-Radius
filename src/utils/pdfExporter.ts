import { jsPDF } from 'jspdf';
import { BlastRadiusReport, IntakeAnswers } from '../types';

export function exportAssessmentToPdf(
  answers: IntakeAnswers,
  report: BlastRadiusReport
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = 40;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 44;
    }
  };

  const projectTitle =
    answers.projectName.trim() ||
    `${answers.sourceSystem || 'Internal App'} to ${answers.targetSystem || 'Target System'}`;

  // 1. Top Dark Brand Banner
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, y, contentWidth, 78, 10, 10, 'F');

  doc.setTextColor(244, 63, 94);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('AIBLASTRADIUS  •  AI & MCP SECURITY ARCHITECTURE REVIEW', margin + 18, y + 22);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(projectTitle, contentWidth - 150);
  doc.text(titleLines[0] || 'AI Integration Assessment', margin + 18, y + 44);

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Team: ${answers.requesterTeam || 'Unspecified'}  |  Date: ${new Date(
      report.generatedAt
    ).toLocaleDateString()}  |  Engine: ${report.evaluatedBy}`,
    margin + 18,
    y + 63
  );

  // Score pill on right of header
  const scoreBg: [number, number, number] =
    report.overallScore >= 75
      ? [225, 29, 72]
      : report.overallScore >= 50
      ? [217, 119, 6]
      : [5, 150, 105];
  doc.setFillColor(...scoreBg);
  doc.roundedRect(pageWidth - margin - 118, y + 14, 102, 50, 8, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${report.overallScore}/100`, pageWidth - margin - 67, y + 37, { align: 'center' });
  doc.setFontSize(7.5);
  doc.text(report.blastTier.toUpperCase(), pageWidth - margin - 67, y + 53, {
    align: 'center',
  });

  y += 96;

  // 2. Intake Snapshot Strip
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 58, 8, 8, 'FD');

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('SOURCE -> TARGET:', margin + 12, y + 18);
  doc.text('CAPABILITY & AUTH:', margin + 12, y + 34);
  doc.text('DATA TOUCHED:', margin + 12, y + 50);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(
    `${answers.sourceSystem || 'Internal Client'}  -->  ${answers.targetSystem || 'Target Service'} (${answers.archetype})`,
    margin + 108,
    y + 18
  );
  const capAuthLine = doc.splitTextToSize(
    `${answers.capabilities}  |  Auth: ${answers.authDescription.trim() || 'Unspecified'}  |  Audience: ${answers.audience}`,
    contentWidth - 120
  );
  doc.text(capAuthLine[0] || answers.capabilities, margin + 108, y + 34);
  const dataLine = doc.splitTextToSize(answers.dataCategories.join(', '), contentWidth - 120);
  doc.text(dataLine[0] || 'Internal Data', margin + 108, y + 50);

  y += 74;

  // 3. Executive Verdict & Top Fix
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('1. EXECUTIVE SECURITY VERDICT', margin, y);
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const verdictLines = doc.splitTextToSize(report.executiveVerdict, contentWidth);
  doc.text(verdictLines, margin, y);
  y += verdictLines.length * 13 + 6;

  doc.setFillColor(255, 241, 242);
  doc.setDrawColor(254, 205, 211);
  const takeawayLines = doc.splitTextToSize(`Priority Fix: ${report.topTakeaway}`, contentWidth - 24);
  const takeawayHeight = takeawayLines.length * 12 + 14;
  doc.roundedRect(margin, y, contentWidth, takeawayHeight, 6, 6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(159, 18, 57);
  doc.text(takeawayLines, margin + 12, y + 15);
  y += takeawayHeight + 18;

  // 4. Vector Architecture & Blast Flow Diagram inside PDF
  ensureSpace(125);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. WHITEBOARD TRUST BOUNDARY & BLAST FLOW DIAGRAM', margin, y);
  y += 10;

  doc.setFillColor(250, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 92, 8, 8, 'FD');

  const zones: { key: string; title: string }[] = [
    { key: 'actor', title: 'ZONE 1: INITIATOR' },
    { key: 'ai-runtime', title: 'ZONE 2: AI RUNTIME' },
    { key: 'bridge', title: 'ZONE 3: MCP / BRIDGE' },
    { key: 'target-data', title: 'ZONE 4: CROWN JEWELS' },
  ];

  const boxW = 112;
  const gap = (contentWidth - 24 - boxW * 4) / 3;

  zones.forEach((z, idx) => {
    const bx = margin + 12 + idx * (boxW + gap);
    const by = y + 14;
    const node =
      report.whiteboardNodes.find((n) => n.zone === z.key && n.kind !== 'threat-note') ||
      report.whiteboardNodes[idx];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(z.title, bx, by);

    const isHighRisk = node?.riskLevel === 'critical' || node?.riskLevel === 'high';
    doc.setFillColor(255, 255, 255);
    if (isHighRisk) {
      doc.setDrawColor(244, 63, 94);
    } else {
      doc.setDrawColor(148, 163, 184);
    }
    doc.roundedRect(bx, by + 6, boxW, 56, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    const lbl = doc.splitTextToSize(node?.label || z.title, boxW - 12);
    doc.text(lbl.slice(0, 2), bx + 6, by + 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(isHighRisk ? 190 : 71, isHighRisk ? 18 : 85, isHighRisk ? 60 : 105);
    doc.text((node?.protocolOrBadge || 'FLOW').slice(0, 22), bx + 6, by + 52);

    // Draw connecting arrow to next box
    if (idx < 3) {
      const arrowStartX = bx + boxW + 2;
      const arrowEndX = bx + boxW + gap - 2;
      const arrowY = by + 34;
      doc.setDrawColor(225, 29, 72);
      doc.setLineWidth(1.3);
      doc.line(arrowStartX, arrowY, arrowEndX, arrowY);
      doc.line(arrowEndX - 4, arrowY - 3, arrowEndX, arrowY);
      doc.line(arrowEndX - 4, arrowY + 3, arrowEndX, arrowY);
      doc.setLineWidth(0.7);
    }
  });

  y += 110;

  // 5. Legal & Privacy Oversight Verdict
  ensureSpace(120);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('3. LEGAL, PRIVACY & COMPLIANCE OVERSIGHT VERDICT', margin, y);
  y += 10;

  const legalFill: [number, number, number] =
    report.legalOversight.status === 'required'
      ? [254, 242, 242]
      : report.legalOversight.status === 'recommended'
      ? [255, 251, 235]
      : [236, 253, 245];
  const legalBorder: [number, number, number] =
    report.legalOversight.status === 'required'
      ? [252, 165, 165]
      : report.legalOversight.status === 'recommended'
      ? [253, 230, 138]
      : [167, 243, 208];

  const rationaleLines = doc.splitTextToSize(report.legalOversight.rationale, contentWidth - 24);
  const questionsText = report.legalOversight.questionsForCounsel
    .map((q, i) => `${i + 1}. ${q}`)
    .join('\n');
  const questionLines = doc.splitTextToSize(questionsText, contentWidth - 24);
  const legalBoxH = 42 + rationaleLines.length * 12 + questionLines.length * 11;

  ensureSpace(legalBoxH + 16);
  doc.setFillColor(...legalFill);
  doc.setDrawColor(...legalBorder);
  doc.roundedRect(margin, y, contentWidth, legalBoxH, 8, 8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `[${report.legalOversight.status.toUpperCase()}]  ${report.legalOversight.headline}`,
    margin + 12,
    y + 18
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(rationaleLines, margin + 12, y + 33);

  const qStartY = y + 36 + rationaleLines.length * 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Key Questions for Legal / Privacy Counsel:', margin + 12, qStartY);
  doc.setFont('helvetica', 'normal');
  doc.text(questionLines, margin + 12, qStartY + 12);

  y += legalBoxH + 20;

  // 6. Why It Could Be Dangerous (Threat Scenarios)
  ensureSpace(70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('4. SECURITY IMPLICATIONS & WHY THIS COULD BE DANGEROUS', margin, y);
  y += 14;

  report.dangers.forEach((d, index) => {
    const whyLines = doc.splitTextToSize(`Why Dangerous: ${d.whyDangerous}`, contentWidth - 24);
    const storyLines = doc.splitTextToSize(
      `Exploit Scenario: ${d.realisticExploitStory}`,
      contentWidth - 24
    );
    const cardH = 34 + (whyLines.length + storyLines.length) * 11.5;

    ensureSpace(cardH + 10);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, cardH, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `${index + 1}. [${d.severity.toUpperCase()}] ${d.title} (${d.category})`,
      margin + 12,
      y + 16
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(whyLines, margin + 12, y + 30);
    doc.setTextColor(100, 116, 139);
    doc.text(storyLines, margin + 12, y + 32 + whyLines.length * 11.5);

    y += cardH + 10;
  });

  y += 8;

  // 7. Security Best Practices
  ensureSpace(65);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('5. MANDATORY SECURITY BEST PRACTICES & GUARDRAILS', margin, y);
  y += 14;

  report.bestPractices.forEach((bp) => {
    const descLines = doc.splitTextToSize(bp.description, contentWidth - 20);
    const rowH = 22 + descLines.length * 11;
    ensureSpace(rowH + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `• [${bp.priority.toUpperCase()} • ${bp.pillar}] ${bp.title}`,
      margin + 4,
      y + 10
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(descLines, margin + 14, y + 22);

    y += rowH + 4;
  });

  y += 10;

  // 8. Actionable Next Steps Sign-Off Checklist
  ensureSpace(65);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('6. PRIORITIZED NEXT STEPS & APPROVAL CHECKLIST', margin, y);
  y += 14;

  report.nextSteps.forEach((ns) => {
    const actionLines = doc.splitTextToSize(
      `[ ] [${ns.phase}] (${ns.owner}): ${ns.action}  --> Deliverable: ${ns.deliverable}`,
      contentWidth - 16
    );
    const h = actionLines.length * 12 + 8;
    ensureSpace(h + 4);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, y, contentWidth, h, 5, 5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(actionLines, margin + 10, y + 13);

    y += h + 6;
  });

  // Footer page numbering across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Generated by AIBlastRadius (Open-Source AI Integration Security Evaluator)  •  Page ${p} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: 'center' }
    );
  }

  const safeSlug = projectTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  doc.save(`AIBlastRadius-${safeSlug || 'assessment'}.pdf`);
}

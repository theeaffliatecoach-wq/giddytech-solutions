import { readFileSync } from "node:fs";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import { eq } from "drizzle-orm";
import { assertDashboardAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { clients, quotations, quotationItems, paymentMilestones } from "@/lib/db/schema";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertDashboardAdmin();
  } catch {
    return Response.json({ error: "Administrator authentication required" }, { status: 401 });
  }
  const { id: rawId } = await context.params;
  const parsedId = z.string().uuid().safeParse(rawId);
  if (!parsedId.success) return Response.json({ error: "Invalid quotation identifier" }, { status: 400 });
  const id = parsedId.data;
  const db = getDb();
  const [quote] = await db.select().from(quotations).where(eq(quotations.id, id)).limit(1);
  if (!quote) return Response.json({ error: "Quotation not found" }, { status: 404 });
  const [client] = await db.select().from(clients).where(eq(clients.id, quote.clientId)).limit(1);
  if (!client) return Response.json({ error: "Client not found" }, { status: 404 });
  const items = await db.select().from(quotationItems).where(eq(quotationItems.quotationId, id)).orderBy(quotationItems.sortOrder);
  const milestones = await db.select().from(paymentMilestones).where(eq(paymentMilestones.quotationId, id)).orderBy(paymentMilestones.sortOrder);

  const doc = new PDFDocument({ size: "A4", margin: 52, info: { Title: `Quotation ${quote.quoteNumber}`, Author: "GiddyTech Solutions" } });
  const chunks: Buffer[] = [];
  const pdf = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const navy = "#102039";
  const muted = "#62738a";
  const currency = quote.currency === "KES" ? "KSh" : "USD";
  const amount = (value: string) => { const [whole, fraction = "00"] = value.split("."); return `${currency} ${whole.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")}.${fraction.padEnd(2, "0").slice(0, 2)}`; };

  // Use the approved full-colour brand artwork as a centered letterhead.
  // The fit box preserves the logo's intrinsic aspect ratio and keeps it centered.
  // next.config.ts traces this asset into the serverless function bundle.
  const logoPath = join(process.cwd(), "public", "brand", "giddytech-solutions-logo.png");
  const logo = readFileSync(logoPath);
  doc.image(logo, 52, 28, { fit: [491, 115], align: "center", valign: "center" });
  doc.moveTo(52, 160).lineTo(543, 160).strokeColor("#dce3ed").lineWidth(0.8).stroke();

  doc.fillColor(navy).font("Helvetica-Bold").fontSize(23).text("QUOTATION", 52, 177, { width: 491, align: "center" });
  doc.moveDown(0.35);
  doc.font("Helvetica-Bold").fontSize(11).text(quote.quoteNumber, 52, 208, { width: 491, align: "center" });
  doc.font("Helvetica").fontSize(9).fillColor(muted).text(`Issued: ${quote.createdAt.toISOString().slice(0, 10)}   Status: ${quote.status.toUpperCase()}`, 52, 225, { width: 491, align: "center" });
  if (quote.validUntil) doc.text(`Valid until: ${quote.validUntil}`, 52, 239, { width: 491, align: "center" });
  doc.y = quote.validUntil ? 270 : 256;
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text("PREPARED FOR");
  doc.font("Helvetica").fontSize(10).text(client.name);
  if (client.company) doc.text(client.company);
  if (client.email) doc.text(client.email);
  if (client.phone) doc.text(client.phone);
  if (client.address) doc.text(client.address);
  doc.moveDown(1.1);
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(14).text(quote.title);
  if (quote.scope) doc.moveDown(0.3).font("Helvetica").fontSize(9).fillColor(muted).text(quote.scope, { lineGap: 3 });
  doc.moveDown(1);
  const left = 52, descWidth = 260, qtyX = 320, unitX = 375, totalX = 455;
  const drawTableHeader = (top: number) => {
    doc.rect(left, top, 491, 25).fill(navy);
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
    doc.text("DESCRIPTION", left + 8, top + 8);
    doc.text("QTY", qtyX, top + 8);
    doc.text("UNIT PRICE", unitX, top + 8);
    doc.text("TOTAL", totalX, top + 8);
  };
  let y = doc.y;
  if (y > 650) { doc.addPage(); y = 55; }
  drawTableHeader(y);
  y += 34;
  for (const item of items) {
    doc.font("Helvetica").fontSize(8);
    const descriptionHeight = doc.heightOfString(item.description, { width: descWidth - 12, lineGap: 2 });
    const rowHeight = Math.max(24, descriptionHeight + 10);
    if (y + rowHeight > 710) {
      doc.addPage();
      y = 55;
      drawTableHeader(y);
      y += 34;
    }
    doc.fillColor(navy).font("Helvetica").fontSize(8).text(item.description, left + 8, y, { width: descWidth - 12, lineGap: 2 });
    doc.fillColor(muted).text(item.quantity, qtyX, y, { width: 48 });
    doc.text(amount(item.unitPrice), unitX, y, { width: 75 });
    doc.fillColor(navy).font("Helvetica-Bold").text(amount(item.lineTotal), totalX, y, { width: 88 });
    y += rowHeight;
    doc.moveTo(left, y - 5).lineTo(543, y - 5).strokeColor("#dce3ed").lineWidth(0.5).stroke();
  }

  const totalsSpace = 105;
  if (y + totalsSpace > 710) { doc.addPage(); y = 55; }
  y += 8;
  doc.fillColor(muted).font("Helvetica").fontSize(9).text("Subtotal", 365, y, { width: 80, align: "right" });
  doc.fillColor(navy).text(amount(quote.subtotal), 455, y, { width: 88, align: "right" }); y += 17;
  if (Number(quote.discount) > 0) { doc.fillColor(muted).text("Discount", 365, y, { width: 80, align: "right" }); doc.fillColor(navy).text("-" + amount(quote.discount), 455, y, { width: 88, align: "right" }); y += 17; }
  if (Number(quote.tax) > 0) { doc.fillColor(muted).text("Tax", 365, y, { width: 80, align: "right" }); doc.fillColor(navy).text(amount(quote.tax), 455, y, { width: 88, align: "right" }); y += 17; }
  doc.rect(355, y - 4, 188, 31).fill("#eaf0f8");
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(11).text("TOTAL", 365, y + 6);
  doc.text(amount(quote.total), 455, y + 6, { width: 88, align: "right" });
  y += 48;

  const drawMilestoneHeading = () => {
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text("PAYMENT MILESTONES", 52, y);
    y += 18;
  };
  if (y + 45 > 710) { doc.addPage(); y = 55; }
  drawMilestoneHeading();
  for (const milestone of milestones) {
    doc.font("Helvetica").fontSize(8);
    const label = `${milestone.label} · ${milestone.percentage ?? "—"}% · ${milestone.status}`;
    const rowHeight = Math.max(16, doc.heightOfString(label, { width: 340, lineGap: 1 }) + 3);
    if (y + rowHeight > 710) { doc.addPage(); y = 55; drawMilestoneHeading(); }
    doc.fillColor(muted).font("Helvetica").fontSize(8).text(label, 52, y, { width: 340, lineGap: 1 });
    doc.fillColor(navy).font("Helvetica-Bold").text(amount(milestone.amount), 420, y, { width: 123, align: "right" });
    y += rowHeight;
  }
  if (quote.terms) {
    y += 12;
    if (y + 45 > 710) { doc.addPage(); y = 55; }
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text("TERMS AND CONDITIONS", 52, y);
    y += 16;
    doc.fillColor(muted).font("Helvetica").fontSize(8).text(quote.terms, 52, y, { width: 491, lineGap: 3 });
  }
  doc.moveDown(2);
  doc.fillColor(muted).font("Helvetica").fontSize(8).text("GiddyTech Solutions · giddytechsolutions@gmail.com · +254 703 628 411", 52, 770, { align: "center", width: 491 });
  doc.end();
  const buffer = await pdf;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.quoteNumber}.pdf"`,
      "Cache-Control": "private, no-store"
    }
  });
}

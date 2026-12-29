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
  const blue = "#315f9f";
  const muted = "#62738a";
  const currency = quote.currency === "KES" ? "KSh" : "USD";
  const amount = (value: string) => { const [whole, fraction = "00"] = value.split("."); return `${currency} ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${fraction.padEnd(2, "0").slice(0, 2)}`; };

  // Draw the GiddyTech brand mark as vector artwork so it stays sharp in print.
  doc.save();
  doc.lineWidth(4).strokeColor(blue).circle(82, 76, 27).stroke();
  doc.lineWidth(1.5).strokeColor("#00a8d6");
  doc.moveTo(82, 49).bezierCurveTo(64, 59, 64, 93, 82, 103).stroke();
  doc.moveTo(82, 49).bezierCurveTo(100, 59, 100, 93, 82, 103).stroke();
  doc.moveTo(56, 76).bezierCurveTo(68, 68, 96, 68, 108, 76).stroke();
  doc.moveTo(56, 76).bezierCurveTo(68, 84, 96, 84, 108, 76).stroke();
  doc.lineWidth(4).strokeColor("#f28a1d");
  doc.moveTo(50, 91).bezierCurveTo(66, 111, 111, 106, 119, 70).stroke();
  doc.fillColor("#f28a1d").circle(119, 70, 3).fill();
  doc.restore();

  doc.fillColor(navy).font("Helvetica-Bold").fontSize(22).text("GiddyTech Solutions", 128, 54, { continued: false });
  doc.fillColor(blue).font("Helvetica-Bold").fontSize(8).text("INNOVATE  ·  INTEGRATE  ·  EMPOWER", 129, 82);
  doc.fillColor(muted).font("Helvetica").fontSize(7.5).text("SOFTWARE ENGINEERING  ·  WEB APPLICATIONS  ·  BUSINESS AUTOMATION", 129, 96);
  doc.moveDown(1.5);
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(24).text("QUOTATION");
  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(11).text(quote.quoteNumber);
  doc.font("Helvetica").fontSize(9).fillColor(muted).text(`Issued: ${quote.createdAt.toISOString().slice(0, 10)}   Status: ${quote.status.toUpperCase()}`);
  if (quote.validUntil) doc.text(`Valid until: ${quote.validUntil}`);
  doc.moveDown(1.4);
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
  const tableTop = doc.y;
  doc.rect(left, tableTop, 491, 25).fill(navy);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
  doc.text("DESCRIPTION", left + 8, tableTop + 8);
  doc.text("QTY", qtyX, tableTop + 8);
  doc.text("UNIT PRICE", unitX, tableTop + 8);
  doc.text("TOTAL", totalX, tableTop + 8);
  let y = tableTop + 34;
  for (const item of items) {
    if (y > 690) { doc.addPage(); y = 55; }
    doc.fillColor(navy).font("Helvetica").fontSize(8).text(item.description, left + 8, y, { width: descWidth - 12 });
    doc.fillColor(muted).text(item.quantity, qtyX, y);
    doc.text(amount(item.unitPrice), unitX, y);
    doc.fillColor(navy).font("Helvetica-Bold").text(amount(item.lineTotal), totalX, y);
    y += 28;
    doc.moveTo(left, y - 8).lineTo(543, y - 8).strokeColor("#dce3ed").lineWidth(0.5).stroke();
  }
  y += 8;
  doc.fillColor(muted).font("Helvetica").fontSize(9).text("Subtotal", 365, y, { width: 80, align: "right" });
  doc.fillColor(navy).text(amount(quote.subtotal), 455, y, { width: 88, align: "right" }); y += 17;
  if (Number(quote.discount) > 0) { doc.fillColor(muted).text("Discount", 365, y, { width: 80, align: "right" }); doc.fillColor(navy).text(`-${amount(quote.discount)}`, 455, y, { width: 88, align: "right" }); y += 17; }
  if (Number(quote.tax) > 0) { doc.fillColor(muted).text("Tax", 365, y, { width: 80, align: "right" }); doc.fillColor(navy).text(amount(quote.tax), 455, y, { width: 88, align: "right" }); y += 17; }
  doc.rect(355, y - 4, 188, 31).fill("#eaf0f8");
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(11).text("TOTAL", 365, y + 6);
  doc.text(amount(quote.total), 455, y + 6, { width: 88, align: "right" });
  y += 48;
  if (y > 680) { doc.addPage(); y = 55; }
  doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text("PAYMENT MILESTONES", 52, y); y += 18;
  for (const milestone of milestones) {
    doc.fillColor(muted).font("Helvetica").fontSize(8).text(`${milestone.label} · ${milestone.percentage ?? "—"}% · ${milestone.status}`, 52, y, { width: 340 });
    doc.fillColor(navy).font("Helvetica-Bold").text(amount(milestone.amount), 420, y, { width: 123, align: "right" });
    y += 16;
  }
  if (quote.terms) {
    y += 12;
    if (y > 690) { doc.addPage(); y = 55; }
    doc.fillColor(navy).font("Helvetica-Bold").fontSize(10).text("TERMS AND CONDITIONS", 52, y); y += 16;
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

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createQuotation, updateQuotation } from "../../actions";

type Client = { id: string; name: string };
type InitialQuote = { id: string; clientId: string; title: string; scope: string | null; currency: "KES" | "USD"; discount: string; tax: string; validUntil: string | null; terms: string | null; items: { description: string; quantity: string; unit: string; unitPrice: string }[] };

export function QuotationForm({ clients, initial }: { clients: Client[]; initial?: InitialQuote }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [items, setItems] = useState(initial?.items.map((item) => ({ ...item })) ?? [{ description: "", quantity: "1", unit: "item", unitPrice: "0.00" }]);
  return <form className="workspace-panel workspace-form" onSubmit={(event) => {
    event.preventDefault(); setError("");
    const form = new FormData(event.currentTarget);
    const input = {
      clientId: String(form.get("clientId")), title: String(form.get("title")),
      scope: String(form.get("scope") || ""), currency: String(form.get("currency")),
      discount: String(form.get("discount") || "0"), tax: String(form.get("tax") || "0"),
      validUntil: String(form.get("validUntil") || ""), terms: String(form.get("terms") || ""), items
    };
    startTransition(async () => {
      try { if (initial) await updateQuotation(initial.id, input); else await createQuotation(input); router.push(initial ? `/dashboard/quotations/${initial.id}` : "/dashboard/quotations"); router.refresh(); }
      catch (e) { setError(e instanceof Error ? e.message : "Could not create quotation."); }
    });
  }}>
    <div className="workspace-form-grid">
      <label>Client *<select name="clientId" required defaultValue={initial?.clientId}>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label>
      <label>Quotation title *<input name="title" required maxLength={180} defaultValue={initial?.title} placeholder="Website design and development" /></label>
      <label>Currency<select name="currency" defaultValue={initial?.currency ?? "KES"}><option value="KES">KSh (KES)</option><option value="USD">US Dollar (USD)</option></select></label>
      <label>Valid until<input type="date" name="validUntil" defaultValue={initial?.validUntil ?? ""} /></label>
    </div>
    <label>Scope / description<textarea name="scope" rows={3} defaultValue={initial?.scope ?? ""} /></label>
    <h2>Line items</h2>
    {items.map((item, index) => <div className="workspace-item-row" key={index}>
      <label>Description<input value={item.description} required onChange={(e) => setItems((old) => old.map((v,i) => i===index ? {...v,description:e.target.value}:v))} /></label>
      <label>Qty<input type="number" min="0.001" step="0.001" value={item.quantity} onChange={(e) => setItems((old) => old.map((v,i) => i===index ? {...v,quantity:e.target.value}:v))} /></label>
      <label>Unit<input value={item.unit} onChange={(e) => setItems((old) => old.map((v,i) => i===index ? {...v,unit:e.target.value}:v))} /></label>
      <label>Unit price<input type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => setItems((old) => old.map((v,i) => i===index ? {...v,unitPrice:e.target.value}:v))} /></label>
      <button type="button" className="workspace-remove" disabled={items.length===1} onClick={() => setItems((old) => old.filter((_,i) => i!==index))}>Remove</button>
    </div>)}
    <button type="button" className="workspace-secondary" onClick={() => setItems((old) => [...old,{description:"",quantity:"1",unit:"item",unitPrice:"0.00"}])}>+ Add line item</button>
    <div className="workspace-form-grid">
      <label>Discount amount<input type="number" name="discount" min="0" step="0.01" defaultValue={initial?.discount ?? "0"} /></label>
      <label>Tax amount<input type="number" name="tax" min="0" step="0.01" defaultValue={initial?.tax ?? "0"} /></label>
    </div>
    <label>Terms and conditions<textarea name="terms" rows={3} defaultValue={initial?.terms ?? ""} /></label>
    {error && <p className="workspace-error">{error}</p>}
    <button disabled={pending}>{pending ? "Saving…" : initial ? "Save quotation changes" : "Save draft quotation"}</button>
  </form>;
}

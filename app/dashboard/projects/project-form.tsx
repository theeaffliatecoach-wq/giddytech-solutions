"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveProject } from "../actions";
type Client={id:string;name:string};
type Project={id:string;clientId:string;name:string;description:string|null;status:"planned"|"in_progress"|"on_hold"|"completed"|"cancelled";startDate:string|null;dueDate:string|null};
export function ProjectForm({clients,initial}:{clients:Client[];initial?:Project}) {
 const router=useRouter(); const [pending,startTransition]=useTransition(); const [error,setError]=useState(""); const [message,setMessage]=useState("");
 return <form className="workspace-form" onSubmit={event=>{
  event.preventDefault();setError("");setMessage("");const form=new FormData(event.currentTarget);
  const input={clientId:String(form.get("clientId")),name:String(form.get("name")),description:String(form.get("description")||""),startDate:String(form.get("startDate")||""),dueDate:String(form.get("dueDate")||""),status:String(form.get("status")) as Project["status"]};
  startTransition(async()=>{try{await saveProject(input,initial?.id);setMessage(initial?"Project updated.":"Project created.");router.refresh();if(!initial)(event.target as HTMLFormElement).reset();}catch(cause){setError(cause instanceof Error?cause.message:"Could not save project.");}});
 }}>
  <label>Client *<select name="clientId" required defaultValue={initial?.clientId}>{clients.map(client=><option key={client.id} value={client.id}>{client.name}</option>)}</select></label>
  <label>Project name *<input name="name" required maxLength={180} defaultValue={initial?.name??""}/></label>
  <label>Description<textarea name="description" rows={3} defaultValue={initial?.description??""}/></label>
  <div className="workspace-form-grid"><label>Start date<input type="date" name="startDate" defaultValue={initial?.startDate??""}/></label><label>Due date<input type="date" name="dueDate" defaultValue={initial?.dueDate??""}/></label></div>
  {initial?<label>Project status<select name="status" defaultValue={initial.status}><option value="planned">Planned</option><option value="in_progress">In progress</option><option value="on_hold">On hold</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>:<input type="hidden" name="status" value="planned"/>}
  <button disabled={pending}>{pending?"Saving…":initial?"Save project changes":"Create project"}</button>
  {message&&<p className="workspace-success" role="status">{message}</p>}{error&&<p className="workspace-error" role="alert">{error}</p>}
 </form>;
}


"use strict";
const q=id=>document.getElementById(id);
const modules=["Agent Dashboard","Lead Management","Customer 360°","Call History","Follow-ups","Document Center","Supervisor View","Admin & Integration"];
const leads=[{id:"LD-1001",name:"Avery Brooks",company:"Northstar Demo",phone:"202-555-0101",status:"New"},{id:"LD-1002",name:"Maya Chen",company:"Blue Harbor Demo",phone:"202-555-0102",status:"Callback"},{id:"LD-1003",name:"Jordan Ellis",company:"Juniper Demo",phone:"202-555-0103",status:"Assigned"},{id:"LD-1004",name:"Riley Patel",company:"Cascade Demo",phone:"202-555-0104",status:"Do not call"}];
const calls=[{name:"Maya Chen",outcome:"Callback",duration:"02:14"},{name:"Jordan Ellis",outcome:"Qualified",duration:"03:08"}];
const follow=[{name:"Maya Chen",note:"Review the sample onboarding proposal.",done:false}];
const docs=[{name:"Sample onboarding guide",kind:"Welcome pack",status:"Ready",customer:"Maya Chen"},{name:"Sample proposal",kind:"Proposal",status:"Ready",customer:"Jordan Ellis"}];
const notes={"LD-1002":["Requested a follow-up about onboarding."],"LD-1003":["Discussed sample account requirements."]};
let page=0,customer=leads[1],call=null,paused=false,toastTimer,dialogAction,filter="";
const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const btn=(label,act,cls="")=>'<button class="'+cls+'" data-act="'+act+'" type="button">'+e(label)+'</button>';
const pill=s=>'<span class="pill'+(/Qualified|Completed|Ready|Online|Simulated sent/.test(s)?" green":"")+'">'+e(s)+'</span>';
const card=(title,body,controls="")=>'<section class="card"><div class="card-head"><h2>'+e(title)+'</h2>'+controls+'</div>'+body+'</section>';
const table=(cols,rows)=>rows.length?'<div class="table" tabindex="0" role="region" aria-label="Scrollable data table"><table><thead><tr>'+cols.map(c=>'<th scope="col">'+e(c)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':'<p class="empty">No records to show.</p>';
const metric=(a,b,c)=>'<div class="card metric"><p class="label">'+e(a)+'</p><strong>'+e(b)+'</strong><small>'+e(c)+'</small></div>';
const grid=(...x)=>'<div class="grid">'+x.join("")+'</div>';
function toast(text){clearTimeout(toastTimer);q("toast").textContent=text;toastTimer=setTimeout(()=>q("toast").textContent="",4200)}
function go(i){page=i;filter="";render();q("main").focus()}
function leadRows(query=""){return leads.filter(l=>(l.name+" "+l.company+" "+l.status).toLowerCase().includes(query.toLowerCase())).map(l=>[e(l.id),e(l.name),e(l.company),pill(l.status),'<div class="actions">'+btn("Open","person:"+l.id)+(l.status==="Do not call"?"":btn("Call","call:"+l.id))+'</div>'])}
const leadCols=["Lead","Contact","Company","Status","Actions"];
const callTable=()=>table(["Contact","Outcome","Duration"],calls.map(c=>[e(c.name),pill(c.outcome),e(c.duration)]));
const followTable=()=>table(["Contact","Next action","Status",""],follow.map((f,i)=>[e(f.name),e(f.note),pill(f.done?"Completed":"Pending"),f.done?"":btn("Complete","done:"+i)]));
function render(){
 q("title").textContent=modules[page];
 q("nav").innerHTML=modules.map((x,i)=>'<button type="button" data-act="nav:'+i+'"'+(i===page?' aria-current="page"':'')+'>'+e(x)+'</button>').join("");
 const views=[
 ()=>grid(metric("Calls handled",calls.length,"Simulated call history"),metric("Open leads",leads.length,"Across demo queues"),metric("Callbacks",follow.filter(f=>!f.done).length,"Pending follow-ups"),metric("Agent status",paused?"Paused":"Ready","Sandbox workspace"))+card("Priority leads",table(leadCols,leadRows().slice(0,3)),btn("View all leads","nav:1"))+card("Upcoming callbacks",followTable()),
 ()=>card("Lead queue",'<div id="lead-results">'+table(leadCols,leadRows(filter))+'</div>','<label>Search leads<input id="search" type="search" placeholder="Name, company or status" value="'+e(filter)+'"></label>'),
 ()=>card("Customer profile",'<div class="card-body"><h3>'+e(customer.name)+'</h3><small>'+e(customer.company)+' · '+e(customer.phone)+'</small><ul class="timeline">'+(notes[customer.id]??["No notes yet."]).map(n=>'<li>'+e(n)+'</li>').join("")+'</ul></div>','<label>Customer<select id="select-customer">'+leads.map(l=>'<option value="'+l.id+'"'+(l===customer?' selected':'')+'>'+e(l.name)+'</option>').join("")+'</select></label>')+card("Customer actions",'<div class="card-body actions">'+btn("Add note","note")+btn("Schedule callback","callback")+(customer.status==="Do not call"?"":btn("Start demo call","call:"+customer.id,"primary"))+'</div>'),
 ()=>card("Simulated call history",callTable()),
 ()=>card("Follow-ups and callbacks",followTable(),btn("Schedule callback","callback")),
 ()=>card("Document center",table(["Document","Category","Customer","Status",""],docs.map((d,i)=>[e(d.name),e(d.kind),e(d.customer),pill(d.status),btn("Simulate email","send:"+i)]))),
 ()=>grid(metric("Agents",3,"Synthetic team"),metric("Calls handled",calls.length,"Demo queue activity"),metric("Open callbacks",follow.filter(f=>!f.done).length,"Across the team"))+card("Agent activity",table(["Agent","Campaign","Status"],[["Demo Agent","Sales demo",pill(paused?"Paused":"Ready")],["Morgan Lee","Sales demo",pill("Ready")],["Taylor Singh","Verification demo",pill("Offline")]])),
 ()=>card("Integration overview",table(["Service","Mode","Access"],[["VICIdial Sales","Simulator","No live connection"],["VICIdial Verification","Simulator","No live connection"],["Email delivery","Simulator","No messages sent"]]))+card("Public preview limits",'<div class="card-body"><p>No authentication, credentials, uploaded files, or customer data are included. This screen does not change any real settings.</p></div>')
 ];
 q("view").innerHTML=views[page](); syncCall()
}
function syncCall(){
 q("call-label").textContent=call?call.state:"Idle";q("call-name").textContent=call?call.name:"Ready for calls";
 q("hold").hidden=!call;q("transfer").hidden=!call;q("end").hidden=!call;q("dial").hidden=!!call;
 q("hold").textContent=call?.state==="On hold"?"Resume":"Hold";
 q("agent").textContent=paused?"Paused":call?"On call":"Ready";q("pause").textContent=paused?"Set ready":"Pause agent";q("pause").disabled=!!call;
}
function time(){const t=call?Math.floor((Date.now()-call.start)/1000):0;return [Math.floor(t/60),t%60].map(x=>String(x).padStart(2,"0")).join(":")}
function begin(name){if(call){toast("Finish the current demo call first.");return}if(paused){toast("Set the demo agent to Ready first.");return}call={name,start:Date.now(),state:"Connected"};syncCall();toast("Demo call connected. No call was placed.")}
function ask(title,body,label,fn){q("dialog-title").textContent=title;q("dialog-body").innerHTML=body;q("confirm").textContent=label;dialogAction=fn;q("dialog").showModal()}
q("dialog").setAttribute("aria-labelledby","dialog-title");
q("dialog-form").addEventListener("submit",ev=>{ev.preventDefault();const data=new FormData(ev.currentTarget);const act=dialogAction;q("dialog").close();act(data)});
q("close").onclick=()=>q("dialog").close();
q("dial").onclick=()=>ask("Demo dialpad",'<p class="muted">Choose a fictional contact. No call will be made.</p><label>Sample contact<select name="who">'+leads.filter(x=>x.status!=="Do not call").map(l=>'<option>'+e(l.name)+'</option>').join("")+'</select></label>',"Simulate call",d=>begin(d.get("who")));
q("hold").onclick=()=>{if(call){call.state=call.state==="On hold"?"Connected":"On hold";syncCall()}};
q("transfer").onclick=()=>ask("Simulate transfer",'<p>Transfer to the sample Verification queue?</p>',"Simulate transfer",()=>{if(call){call.state="Transferred";syncCall();toast("Simulated transfer complete.")}});
q("pause").onclick=()=>{paused=!paused;render();q("pause").focus()};
q("end").onclick=()=>ask("Save the call outcome",'<label>Disposition<select name="outcome"><option>Qualified</option><option>Callback</option><option>No answer</option></select></label>',"Save outcome",d=>{if(!call)return;const outcome=d.get("outcome");calls.unshift({name:call.name,outcome,duration:time()});if(outcome==="Callback")follow.unshift({name:call.name,note:"Follow up on the simulated call.",done:false});call=null;render();q("dial").focus();toast("Demo call saved.")});
function handle(x){const [kind,id]=x.split(":");if(kind==="nav"){go(Number(id));return}if(kind==="person"){customer=leads.find(l=>l.id===id)??customer;go(2);return}if(kind==="call"){const lead=leads.find(l=>l.id===id);if(lead&&lead.status!=="Do not call")begin(lead.name);return}
 if(kind==="done"){follow[Number(id)].done=true;render();toast("Callback completed.")}
 if(kind==="send"){const d=docs[Number(id)];ask("Simulate document email",'<p>'+e(d.name)+' · '+e(d.customer)+'</p><p class="muted">This only updates the demo status. Nothing is sent.</p>',"Simulate email",()=>{d.status="Simulated sent";render();toast("Demo status updated. No email sent.")})}
 if(kind==="note")ask("Add a demo note",'<label>Note<textarea name="note" required maxlength="180" placeholder="Example: Follow up next week"></textarea></label>',"Save note",d=>{let v=d.get("note").trim();if(!v)return;(notes[customer.id]??=[]).unshift(v);render();toast("Note saved for this session.")});
 if(kind==="callback")ask("Schedule a demo callback",'<label>Customer<select name="who">'+leads.map(l=>'<option'+(l===customer?" selected":"")+'>'+e(l.name)+'</option>').join("")+'</select></label><label>When<input name="when" type="datetime-local" required></label><label>Reminder<input name="note" maxlength="120" placeholder="Optional note"></label>',"Save callback",d=>{follow.unshift({name:d.get("who"),note:d.get("when").replace("T"," ")+" · "+(d.get("note")||"Demo callback"),done:false});go(4);toast("Demo callback saved.")});
}
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-act]");if(b)handle(b.dataset.act)});
document.addEventListener("input",ev=>{if(ev.target.id==="search"){filter=ev.target.value;q("lead-results").innerHTML=table(leadCols,leadRows(filter))}});
document.addEventListener("change",ev=>{if(ev.target.id==="select-customer"){customer=leads.find(l=>l.id===ev.target.value)??customer;render();q("select-customer").focus()}});
setInterval(()=>q("timer").textContent=time(),1000);
render();

const STORAGE_KEY = "supportdesk-pro-v1";
const seed = [
  {id:2048,customer:"Alex Morgan",email:"alex.morgan@northstar.io",subject:"Unable to reset account password",description:"The password reset email is not arriving. The customer checked spam and tried requesting a new link twice.",priority:"High",status:"Open",created:"Oct 21, 2026",updated:"12 min ago",notes:[{text:"Customer confirmed the email address is correct. Needs follow-up.",date:"Today · 9:42 AM"}]},
  {id:2047,customer:"Sofia Petrova",email:"sofia@brightlabs.co",subject:"Contacts not syncing with CRM",description:"Contacts from an external CRM integration are not appearing in the contact list.",priority:"Medium",status:"In Progress",created:"Oct 21, 2026",updated:"38 min ago",notes:[{text:"Asked customer to confirm integration permissions.",date:"Today · 9:18 AM"}]},
  {id:2046,customer:"Daniel Reed",email:"daniel@reedconsulting.com",subject:"Question about user permissions",description:"Customer needs help understanding the difference between standard and admin access.",priority:"Low",status:"Resolved",created:"Oct 20, 2026",updated:"1 hr ago",notes:[{text:"Shared the permissions guide. Customer confirmed the issue is resolved.",date:"Yesterday · 4:30 PM"}]},
  {id:2045,customer:"Maya Chen",email:"maya@orbitcommerce.com",subject:"Dashboard report shows incorrect totals",description:"The monthly revenue report does not match the customer's exported figures.",priority:"High",status:"In Progress",created:"Oct 20, 2026",updated:"2 hrs ago",notes:[]},
  {id:2044,customer:"James Wilson",email:"j.wilson@atlasgroup.com",subject:"How to add a new team member",description:"Customer is onboarding a new colleague and needs help with account access.",priority:"Low",status:"Resolved",created:"Oct 19, 2026",updated:"Yesterday",notes:[]},
  {id:2043,customer:"Elena Dimitrova",email:"elena@studioe.bg",subject:"Email campaign failed to send",description:"Campaign remained in draft status after the scheduled send time.",priority:"Medium",status:"Open",created:"Oct 19, 2026",updated:"Yesterday",notes:[]},
  {id:2042,customer:"Noah Bennett",email:"noah@bennett.dev",subject:"Unable to connect calendar",description:"Calendar integration displays an authorization error.",priority:"Medium",status:"Resolved",created:"Oct 18, 2026",updated:"2 days ago",notes:[]},
  {id:2041,customer:"Isabella Rossi",email:"isabella@rossi.design",subject:"Duplicate customer records",description:"Several customer records appear twice after a data import.",priority:"High",status:"Open",created:"Oct 18, 2026",updated:"2 days ago",notes:[]}
];
let tickets = [];
let activeTab = "All";
let toastTimer;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const slug = value => value.toLowerCase().replaceAll(" ","-");
const initials = name => name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();

function loadLocal(){try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):structuredClone(seed)}catch{return structuredClone(seed)}}
async function save(){
 localStorage.setItem(STORAGE_KEY,JSON.stringify(tickets));
 try {
   const response = await fetch("/api/tickets",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(tickets)});
   if(!response.ok) throw new Error("API save failed");
 } catch (error) {
   // Local fallback keeps the demo usable when opened without the optional Node server.
   console.info("SupportDesk API unavailable; saved in this browser only.");
 }
}
async function initialize(){
 try {
   const response=await fetch("/api/tickets");
   if(!response.ok) throw new Error("API unavailable");
   const data=await response.json();
   tickets=Array.isArray(data)?data:loadLocal();
 } catch {
   tickets=loadLocal();
 }
 renderAll();
}
function toast(message){$("#toast-message").textContent=message;$("#toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").classList.remove("show"),2600)}
function counts(){return {total:tickets.length,open:tickets.filter(t=>t.status==="Open").length,progress:tickets.filter(t=>t.status==="In Progress").length,resolved:tickets.filter(t=>t.status==="Resolved").length,high:tickets.filter(t=>t.priority==="High").length}}
function customerMap(){const map=new Map();tickets.forEach(t=>{const key=t.email?.toLowerCase()||t.customer.toLowerCase();if(!map.has(key))map.set(key,{name:t.customer,email:t.email||"No email provided",tickets:[],last:t.updated});map.get(key).tickets.push(t)});return [...map.values()]}
function avatarClass(index){return ["","c2","c3","c4"][index%4]}
function pill(value,type){return `<span class="pill ${type}-${slug(value)}">${esc(value)}</span>`}

function renderOverview(){
 const c=counts();$("#metric-total").textContent=c.total;$("#metric-open").textContent=c.open;$("#metric-progress").textContent=c.progress;$("#metric-resolved").textContent=c.resolved;$("#nav-ticket-count").textContent=c.total;
 $("#priority-total").textContent=c.total;
 const priorities=["High","Medium","Low"], colors={High:"#9285ff",Medium:"#efb75f",Low:"#4c91d8"};
 const pcts=priorities.map(p=>c.total?tickets.filter(t=>t.priority===p).length/c.total*100:0);
 let start=0;const segments=priorities.map((p,i)=>{const end=start+pcts[i];const part=`${colors[p]} ${start}% ${end}%`;start=end;return part});
 $("#priority-donut").style.background=`conic-gradient(${segments.join(",")})`;
 $("#priority-legend").innerHTML=priorities.map(p=>`<div class="priority-item"><span style="--c:${colors[p]}">${p}</span><b>${tickets.filter(t=>t.priority===p).length}</b></div>`).join("");
 const labels=["Tue","Wed","Thu","Fri","Sat","Sun","Mon"],created=[8,13,9,17,12,22,18],resolved=[5,9,8,12,10,15,14];
 $("#activity-bars").innerHTML=labels.map((l,i)=>`<div class="bar-group"><div class="bar" style="height:${created[i]/40*100}%"></div><div class="bar resolved" style="height:${resolved[i]/40*100}%"></div></div>`).join("");
 $("#activity-labels").innerHTML=labels.map(l=>`<span>${l}</span>`).join("");
 $("#recent-table").innerHTML=[...tickets].sort((a,b)=>b.id-a.id).slice(0,5).map((t,i)=>`<tr data-ticket="${t.id}"><td><span class="ticket-link">#${t.id}</span></td><td><div class="customer-cell"><span class="mini-avatar ${avatarClass(i)}">${initials(t.customer)}</span>${esc(t.customer)}</div></td><td>${esc(t.subject)}</td><td>${pill(t.priority,"priority")}</td><td>${pill(t.status,"status")}</td><td>${esc(t.updated)}</td></tr>`).join("");
}
function filteredTickets(){
 const q=$("#ticket-search").value.trim().toLowerCase(),priority=$("#priority-filter").value,sort=$("#sort-filter").value;
 let list=tickets.filter(t=>(activeTab==="All"||t.status===activeTab)&&(priority==="All"||t.priority===priority)&&[t.id,t.customer,t.email,t.subject,t.description].join(" ").toLowerCase().includes(q));
 if(sort==="newest")list.sort((a,b)=>b.id-a.id);if(sort==="oldest")list.sort((a,b)=>a.id-b.id);if(sort==="priority"){const rank={High:3,Medium:2,Low:1};list.sort((a,b)=>rank[b.priority]-rank[a.priority])}
 return list;
}
function renderTickets(){
 const c=counts();$("#tab-all").textContent=c.total;$("#tab-open").textContent=c.open;$("#tab-progress").textContent=c.progress;$("#tab-resolved").textContent=c.resolved;
 const list=filteredTickets();
 $("#tickets-table").innerHTML=list.map((t,i)=>`<tr data-ticket="${t.id}"><td><input type="checkbox" aria-label="Select ticket ${t.id}" onclick="event.stopPropagation()"></td><td><span class="ticket-link">#${t.id}</span></td><td><div class="customer-cell"><span class="mini-avatar ${avatarClass(i)}">${initials(t.customer)}</span>${esc(t.customer)}</div></td><td>${esc(t.subject)}</td><td>${pill(t.priority,"priority")}</td><td>${pill(t.status,"status")}</td><td>${esc(t.created)}</td><td><button class="more-btn" data-open-ticket="${t.id}" aria-label="Open ticket">•••</button></td></tr>`).join("");
 $("#tickets-empty").hidden=list.length>0;$("#ticket-results").textContent=`Showing ${list.length} of ${tickets.length} tickets`;
}
function renderCustomers(){
 const customers=customerMap();$("#customer-total").textContent=`${customers.length} customers`;
 $("#customer-grid").innerHTML=customers.map((c,i)=>`<article class="customer-card"><div class="customer-card-top"><div class="customer-avatar">${initials(c.name)}</div><div><strong>${esc(c.name)}</strong><small>${esc(c.email)}</small></div></div><div class="customer-meta"><span>Support tickets</span><b>${c.tickets.length}</b></div><div class="customer-meta"><span>Latest activity</span><b>${esc(c.last)}</b></div></article>`).join("");
}
function renderAnalytics(){
 const c=counts(),customers=customerMap(),rate=c.total?Math.round(c.resolved/c.total*100):0;
 $("#resolution-rate").textContent=rate+"%";$("#high-priority").textContent=c.high;$("#analytics-customers").textContent=customers.length;$("#avg-tickets").textContent=customers.length?(c.total/customers.length).toFixed(1):"0";
 const rows=[["Open",c.open,"#69a9f7"],["In Progress",c.progress,"#efb75f"],["Resolved",c.resolved,"#45cba6"]];
 $("#status-breakdown").innerHTML=rows.map(([name,value,color])=>`<div class="break-row"><span>${name}</span><div class="break-track"><div class="break-fill" style="width:${c.total?value/c.total*100:0}%;background:${color}"></div></div><b>${value}</b></div>`).join("");
 const ps=[["High",c.high,"#f07883"],["Medium",tickets.filter(t=>t.priority==="Medium").length,"#efb75f"],["Low",tickets.filter(t=>t.priority==="Low").length,"#69a9f7"]];
 $("#priority-breakdown").innerHTML=ps.map(([name,value,color])=>`<div class="break-row"><span>${name}</span><div class="break-track"><div class="break-fill" style="width:${c.total?value/c.total*100:0}%;background:${color}"></div></div><b>${value}</b></div>`).join("");
}
function renderAll(){renderOverview();renderTickets();renderCustomers();renderAnalytics()}
function showView(name){
 $$(".view").forEach(v=>v.classList.remove("active-view"));$("#view-"+name).classList.add("active-view");
 $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
 $("#breadcrumb-current").textContent=name[0].toUpperCase()+name.slice(1);
 $("#sidebar").classList.remove("mobile-open");window.scrollTo({top:0,behavior:"smooth"});
}
function openCreate(){const modal=$("#ticket-modal");modal.classList.add("open");modal.setAttribute("aria-hidden","false");setTimeout(()=>modal.querySelector('[name="customer"]').focus(),50)}
function closeModal(id){const m=$("#"+id);m.classList.remove("open");m.setAttribute("aria-hidden","true")}
function openDetail(id){
 const t=tickets.find(x=>x.id===Number(id));if(!t)return;
 $("#detail-content").innerHTML=`<div class="detail-head"><div><div class="eyebrow">TICKET #${t.id}</div><h2 id="detail-title">${esc(t.subject)}</h2><p>Created ${esc(t.created)} · Updated ${esc(t.updated)}</p></div><button class="close-btn" data-close-detail aria-label="Close">×</button></div>
 <div class="detail-grid"><div class="detail-field"><small>Customer</small><strong>${esc(t.customer)}</strong></div><div class="detail-field"><small>Email</small><strong>${esc(t.email||"Not provided")}</strong></div><div class="detail-field"><small>Priority</small>${pill(t.priority,"priority")}</div><div class="detail-field"><small>Status</small><select class="select-dark" id="detail-status" data-id="${t.id}">${["Open","In Progress","Resolved"].map(s=>`<option ${t.status===s?"selected":""}>${s}</option>`).join("")}</select></div></div>
 <div class="detail-description">${esc(t.description||"No description provided.")}</div>
 <h3 class="detail-section-title">Internal notes <span style="color:#71809a;font-weight:400">(${t.notes.length})</span></h3>
 <div class="note-list">${t.notes.length?t.notes.map(n=>`<div class="note-item">${esc(n.text)}<small>${esc(n.date)}</small></div>`).join(""):'<div class="note-item">No notes yet. Add the first internal note below.</div>'}</div>
 <form class="note-form" id="note-form" data-id="${t.id}"><input name="note" required maxlength="300" placeholder="Add an internal note..."><button class="btn btn-primary" type="submit">Add note</button></form>
 <div class="modal-actions"><button class="btn btn-danger" id="delete-ticket" data-id="${t.id}">Delete ticket</button><button class="btn btn-secondary" data-close-detail>Close</button></div>`;
 $("#detail-modal").classList.add("open");$("#detail-modal").setAttribute("aria-hidden","false");
}
function exportCSV(){
 const cols=["id","customer","email","subject","description","priority","status","created","updated"];
 const csv=[cols.join(","),...tickets.map(t=>cols.map(k=>`"${String(t[k]??"").replaceAll('"','""')}"`).join(","))].join("\n");
 download("supportdesk-tickets.csv",csv,"text/csv");toast("CSV export downloaded");
}
function download(name,content,type){const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function exportJSON(){download("supportdesk-backup.json",JSON.stringify(tickets,null,2),"application/json");toast("Backup exported")}
function resetDemo(){if(!confirm("Reset all tickets to the original demo data? This cannot be undone."))return;tickets=structuredClone(seed);save();renderAll();toast("Demo data has been reset")}

$$(".nav-link").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.view==="knowledge"){showView("knowledge");return}showView(b.dataset.view)}));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
$("#create-ticket-main").addEventListener("click",openCreate);$("#create-ticket-list").addEventListener("click",openCreate);
$("#close-modal").addEventListener("click",()=>closeModal("ticket-modal"));$("#cancel-modal").addEventListener("click",()=>closeModal("ticket-modal"));
$("#ticket-modal").addEventListener("click",e=>{if(e.target.id==="ticket-modal")closeModal("ticket-modal")});
$("#ticket-form").addEventListener("submit",e=>{
 e.preventDefault();const d=new FormData(e.currentTarget);const next={id:Math.max(2000,...tickets.map(t=>t.id))+1,customer:d.get("customer").trim(),email:d.get("email").trim(),subject:d.get("subject").trim(),description:d.get("description").trim(),priority:d.get("priority"),status:d.get("status"),created:"Oct 21, 2026",updated:"Just now",notes:[]};
 tickets.unshift(next);save();renderAll();e.currentTarget.reset();closeModal("ticket-modal");toast(`Ticket #${next.id} created`);
});
$("#ticket-search").addEventListener("input",renderTickets);$("#priority-filter").addEventListener("change",renderTickets);$("#sort-filter").addEventListener("change",renderTickets);
$("#ticket-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;activeTab=b.dataset.tab;$$(".tab").forEach(x=>x.classList.toggle("active",x===b));renderTickets()});
document.addEventListener("click",e=>{
 const row=e.target.closest("[data-ticket]");if(row&&!e.target.closest("input"))openDetail(row.dataset.ticket);
 const open=e.target.closest("[data-open-ticket]");if(open){e.stopPropagation();openDetail(open.dataset.openTicket)}
 if(e.target.closest("[data-close-detail]"))closeModal("detail-modal");
 if(e.target.id==="detail-modal")closeModal("detail-modal");
 if(e.target.id==="delete-ticket"){const id=Number(e.target.dataset.id);if(confirm(`Delete ticket #${id}?`)){tickets=tickets.filter(t=>t.id!==id);save();renderAll();closeModal("detail-modal");toast("Ticket deleted")}}
});
$("#detail-content").addEventListener("change",e=>{if(e.target.id!=="detail-status")return;const t=tickets.find(x=>x.id===Number(e.target.dataset.id));if(t){t.status=e.target.value;t.updated="Just now";save();renderAll();openDetail(t.id);toast("Ticket status updated")}});
$("#detail-content").addEventListener("submit",e=>{if(e.target.id!=="note-form")return;e.preventDefault();const t=tickets.find(x=>x.id===Number(e.target.dataset.id));const value=new FormData(e.target).get("note").trim();if(t&&value){t.notes.push({text:value,date:"Just now · Internal note"});save();openDetail(t.id);toast("Internal note added")}});
$("#export-analytics").addEventListener("click",exportCSV);$("#export-json").addEventListener("click",exportJSON);$("#reset-demo").addEventListener("click",resetDemo);
$("#import-json").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed)||parsed.some(t=>!t.id||!t.customer||!t.subject))throw new Error();tickets=parsed;save();renderAll();toast("Backup imported successfully")}catch{alert("This backup file is not valid SupportDesk data.")}e.target.value=""});
$("#mobile-menu").addEventListener("click",()=>$("#sidebar").classList.toggle("mobile-open"));
$("#help-btn").addEventListener("click",()=>alert("SupportDesk is a portfolio demo. Explore tickets, add internal notes, update statuses, and export your data."));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("ticket-modal");closeModal("detail-modal")}});
initialize();

import { SUPABASE_URL, SUPABASE_KEY, WORKSHOP_SLUG } from "./config.js";
import { defaultData } from "./default-data.js";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let data = structuredClone(defaultData);
let stateRowId = null;
let saveTimer = null;
let currentPage = "overview";
let presentationIndex = 0;

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const uid = prefix => prefix + Math.random().toString(36).slice(2,9);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));

const navItems = [
  ["overview","⌂","Overview"],
  ["tech","▦","Tech Ecosystem"],
  ["matrix","⊞","Impact Matrix"],
  ["mvps","◎","MVP Gallery"],
  ["roadmap","✦","AI Agent Roadmap"],
  ["aileen","◇","Project Aileen"],
  ["priorities","▤","August Priorities"],
  ["decisions","✓","Workshop Decisions"]
];

const pageMeta = {
  overview:["Workshop Overview","Review the ecosystem, validate MVPs, and establish the roadmap."],
  tech:["Tech Ecosystem","Review the current stack and identify where AI expands the system."],
  matrix:["Impact Matrix","Prioritize initiatives live through impact and effort."],
  mvps:["MVP Gallery","Make the strategy tangible with working proof."],
  roadmap:["AI Agent Roadmap","Track agents from concept through operational use."],
  aileen:["Project Aileen","Advance the strategic bet with a focused validation plan."],
  priorities:["August Priorities","Translate decisions into owners, timing, and action."],
  decisions:["Workshop Decisions","Capture commitments while leadership is aligned."]
};

const statusClass = status => {
  const s = status.toUpperCase();
  if (s.includes("ESTABLISHED") || s.includes("OPERATIONAL")) return "green";
  if (s.includes("DEVELOP") || s.includes("MVP DEFINITION")) return "amber";
  if (s.includes("CONCEPT")) return "purple";
  return "red";
};

function toast(message){
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  $("#toastHost").appendChild(el);
  setTimeout(()=>el.remove(),2600);
}

function setSaveState(text, mode=""){
  const el = $("#saveState");
  el.className = "save-state" + (mode ? ` is-${mode}` : "");
  el.innerHTML = `<span class="save-dot"></span><span>${esc(text)}</span>`;
}

async function loadWorkshop(){
  setSaveState("Loading");
  const { data: rows, error } = await sb.from("workshop_state").select("id,data").eq("slug",WORKSHOP_SLUG).limit(1);
  if (error) throw error;
  if (rows?.length){
    stateRowId = rows[0].id;
    data = rows[0].data || structuredClone(defaultData);
  } else {
    const { data: inserted, error: insertError } = await sb.from("workshop_state").insert({slug:WORKSHOP_SLUG,data:defaultData}).select("id,data").single();
    if (insertError) throw insertError;
    stateRowId = inserted.id;
    data = inserted.data;
  }
  renderAll();
  setSaveState("Saved","saved");
}

function scheduleSave(){
  clearTimeout(saveTimer);
  setSaveState("Saving");
  saveTimer = setTimeout(saveWorkshop, 350);
}

async function saveWorkshop(){
  if (!stateRowId) return;
  const { error } = await sb.from("workshop_state").update({data,updated_at:new Date().toISOString()}).eq("id",stateRowId);
  if (error){
    console.error(error);
    setSaveState("Save failed","error");
    toast("We could not save that change.");
  } else {
    setSaveState("Saved","saved");
  }
}

function renderNav(){
  $("#primaryNav").innerHTML = navItems.map(([id,icon,label]) =>
    `<button class="nav__button ${id===currentPage?"is-active":""}" data-page="${id}"><span class="nav__icon">${icon}</span>${label}</button>`
  ).join("");
  $$(".nav__button").forEach(btn => btn.addEventListener("click",()=>showPage(btn.dataset.page)));
}

function showPage(id){
  currentPage = id;
  $$(".page").forEach(page => page.classList.toggle("is-active",page.id===`page-${id}`));
  const [title,subtitle] = pageMeta[id];
  $("#pageTitle").textContent = title;
  $("#pageSubtitle").textContent = subtitle;
  renderNav();
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderSidebar(){
  $("#sidebarOwner").textContent = data.workshop.owner;
  $("#sidebarFacilitator").textContent = data.workshop.facilitator;
  $("#sidebarNextSession").textContent = data.workshop.next;
  $("#workshopDatePill").textContent = data.workshop.date;
}

function renderProgress(){
  const stages = ["Current State","Prioritization","MVP Review","Roadmap","Commitments"];
  $("#progressRail").innerHTML = stages.map((label,index)=>{
    const number = index+1;
    const cls = number < data.workshop.stage ? "is-complete" : number===data.workshop.stage ? "is-current" : "";
    return `<button class="progress-step ${cls}" data-stage="${number}"><span class="progress-step__dot">${number < data.workshop.stage ? "✓" : number}</span>${label}</button>`;
  }).join("");
  $$(".progress-step").forEach(btn=>btn.addEventListener("click",()=>{
    data.workshop.stage=Number(btn.dataset.stage);
    scheduleSave();
    renderProgress();
  }));
}

function renderMetrics(){
  const metrics = [
    ["⌁","Initiatives Reviewed",data.matrix.length,"Across matrix + parking lot"],
    ["✓","Decisions Made",data.decisions.length,"Captured in the session"],
    ["✦","Agents in Roadmap",data.agents.length,"Across all maturity stages"],
    ["◎","MVPs Validated",data.mvps.length,"Working proof available"],
    ["▣","August Priorities",data.priorities.length,"Accountable next actions"]
  ];
  $("#metricsGrid").innerHTML = metrics.map(([icon,label,value,meta])=>
    `<div class="metric-card"><div class="metric-card__icon">${icon}</div><div><small>${label}</small><strong>${value}</strong><small>${meta}</small></div></div>`
  ).join("");
}

function renderTech(containerId, compact=false){
  const host = document.getElementById(containerId);
  if (!host) return;
  host.innerHTML = data.techCategories.map(category=>{
    const items = data.tech.filter(item=>item.category===category).slice(0,compact?5:999);
    return `<section class="tech-column">
      <div class="tech-column__header">${esc(category)}</div>
      <div class="tech-column__drop" data-category="${esc(category)}">
        ${items.map(item=>`<article class="tech-card ${item.type==="growth"?"tech-card--growth":""}" draggable="true" data-tech-id="${item.id}">
          <span>${item.type==="growth"?'<b class="tech-card__type">◆</b> ':""}${esc(item.name)}</span>
          ${compact?"":`<button class="mini-menu" data-edit-tech="${item.id}">•••</button>`}
        </article>`).join("")}
      </div>
    </section>`;
  }).join("");
  enableTechDnD(host);
  $$("[data-edit-tech]",host).forEach(btn=>btn.addEventListener("click",e=>{e.stopPropagation();openTechDialog(btn.dataset.editTech)}));
  $$("[data-tech-id]",host).forEach(card=>card.addEventListener("dblclick",()=>openTechDialog(card.dataset.techId)));
}

function enableTechDnD(host){
  let draggedId = null;
  $$("[data-tech-id]",host).forEach(card=>{
    card.addEventListener("dragstart",()=>{draggedId=card.dataset.techId;card.classList.add("is-dragging")});
    card.addEventListener("dragend",()=>card.classList.remove("is-dragging"));
  });
  $$("[data-category]",host).forEach(zone=>{
    zone.addEventListener("dragover",e=>e.preventDefault());
    zone.addEventListener("drop",e=>{
      e.preventDefault();
      const item = data.tech.find(x=>x.id===draggedId);
      if (item){item.category=zone.dataset.category;scheduleSave();renderAll();}
    });
  });
}

const quadrants = {
  quick:"Quick Wins",
  strategic:"Strategic Bets",
  maintain:"Maintain / Optimize",
  pause:"Pause / Avoid"
};

function renderMatrix(matrixId, parkingId){
  const matrix = document.getElementById(matrixId);
  const parking = document.getElementById(parkingId);
  if (!matrix || !parking) return;
  matrix.innerHTML = Object.entries(quadrants).map(([key,label])=>
    `<section class="quadrant" data-quadrant="${key}">
      <span class="quadrant__label">${label}</span>
      ${data.matrix.filter(item=>item.quadrant===key).map(renderMatrixCard).join("")}
    </section>`
  ).join("");
  parking.innerHTML = data.matrix.filter(item=>item.quadrant==="parking").map(renderMatrixCard).join("");
  enableMatrixDnD(matrix.closest(".matrix-shell"));
}

function renderMatrixCard(item){
  return `<article class="matrix-card" draggable="true" data-matrix-id="${item.id}">
    <span>${esc(item.name)}</span><span class="matrix-card__owner">${esc(item.owner||"")}</span>
  </article>`;
}

function enableMatrixDnD(host){
  if (!host) return;
  let draggedId = null;
  $$("[data-matrix-id]",host).forEach(card=>{
    card.addEventListener("dragstart",()=>{draggedId=card.dataset.matrixId;card.classList.add("is-dragging")});
    card.addEventListener("dragend",()=>card.classList.remove("is-dragging"));
    card.addEventListener("dblclick",()=>openMatrixDialog(card.dataset.matrixId));
  });
  $$("[data-quadrant]",host).forEach(zone=>{
    zone.addEventListener("dragover",e=>e.preventDefault());
    zone.addEventListener("drop",e=>{
      e.preventDefault();
      const item=data.matrix.find(x=>x.id===draggedId);
      if(item){item.quadrant=zone.dataset.quadrant;scheduleSave();renderAll();}
    });
  });
}

function renderMvps(){
  const card = item => `<article class="mvp-card">
    <div class="mvp-card__preview"></div>
    <div class="mvp-card__header">
      <h3>${esc(item.name)}</h3>
      <span class="status-pill status-pill--${statusClass(item.status)}">${esc(item.status)}</span>
    </div>
    <p>${esc(item.description)}</p>
    <div class="mvp-card__actions">
      <a class="button button--ghost" href="${esc(item.url)}" target="_blank" rel="noopener">${item.url==="#"?"Add live link":"Open live MVP"}</a>
      <button class="button button--dark" data-edit-mvp="${item.id}">Edit</button>
    </div>
  </article>`;
  $("#mvpOverview").innerHTML = data.mvps.slice(0,2).map(card).join("");
  $("#mvpFull").innerHTML = data.mvps.map(card).join("");
  $$("[data-edit-mvp]").forEach(btn=>btn.addEventListener("click",()=>openMvpDialog(btn.dataset.editMvp)));
}

function renderRoadmap(){
  $("#roadmapOverview").innerHTML = data.agents.slice(0,6).map(agent=>
    `<div class="roadmap-row"><span class="roadmap-row__name">${esc(agent.name)}</span><span class="status-pill status-pill--${statusClass(agent.status)}">${esc(agent.status)}</span><span class="roadmap-row__meta">${esc(agent.owner)}</span></div>`
  ).join("");
  $("#roadmapTableBody").innerHTML = data.agents.map(agent=>
    `<tr>
      <td><input class="table-input" data-agent-id="${agent.id}" data-field="name" value="${esc(agent.name)}"></td>
      <td><select class="table-input" data-agent-id="${agent.id}" data-field="status">${["MVP ESTABLISHED","DEVELOPMENT","CONCEPT","MVP DEFINITION","EXPANSION","OPERATIONAL"].map(s=>`<option ${s===agent.status?"selected":""}>${s}</option>`).join("")}</select></td>
      <td><input class="table-input" data-agent-id="${agent.id}" data-field="owner" value="${esc(agent.owner)}"></td>
      <td><input class="table-input" data-agent-id="${agent.id}" data-field="target" value="${esc(agent.target)}"></td>
      <td><input class="table-input" data-agent-id="${agent.id}" data-field="notes" value="${esc(agent.notes||"")}"></td>
      <td><button class="delete-button" data-delete-agent="${agent.id}">Delete</button></td>
    </tr>`
  ).join("");
  $$("[data-agent-id]").forEach(input=>input.addEventListener("change",()=>{
    const agent=data.agents.find(x=>x.id===input.dataset.agentId);
    agent[input.dataset.field]=input.value;
    scheduleSave();
    renderRoadmap();
  }));
  $$("[data-delete-agent]").forEach(btn=>btn.addEventListener("click",()=>{
    data.agents=data.agents.filter(x=>x.id!==btn.dataset.deleteAgent);
    scheduleSave();renderAll();
  }));
}

function renderPriorities(){
  $("#priorityOverview").innerHTML = data.priorities.slice(0,4).map((item,index)=>
    `<article class="priority-item"><span class="priority-index">${index+1}</span><div><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div><div class="priority-owner"><span class="status-pill status-pill--${item.level==="HIGH"?"red":"amber"}">${esc(item.level)}</span><br><br>${esc(item.owner)}</div></article>`
  ).join("");
  $("#priorityFull").innerHTML = data.priorities.map((item,index)=>
    `<article class="priority-card">
      <span class="priority-card__number">${String(index+1).padStart(2,"0")}</span>
      <span class="status-pill status-pill--${item.level==="HIGH"?"red":"amber"}">${esc(item.level)} PRIORITY</span>
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.description)}</p>
      <div class="priority-card__footer"><strong>${esc(item.owner)}</strong><button class="text-button" data-edit-priority="${item.id}">Edit →</button></div>
    </article>`
  ).join("");
  $$("[data-edit-priority]").forEach(btn=>btn.addEventListener("click",()=>openPriorityDialog(btn.dataset.editPriority)));
}

function renderDecisions(){
  $("#decisionFull").innerHTML = data.decisions.map(item=>
    `<article class="decision-card">
      <div class="decision-card__top"><span class="status-pill status-pill--green">${esc(item.status)}</span><button class="text-button" data-edit-decision="${item.id}">Edit →</button></div>
      <h3>${esc(item.title)}</h3>
      <p><strong>Owner:</strong> ${esc(item.owner)} &nbsp; • &nbsp; <strong>Date:</strong> ${esc(item.date)}</p>
    </article>`
  ).join("");
  $$("[data-edit-decision]").forEach(btn=>btn.addEventListener("click",()=>openDecisionDialog(btn.dataset.editDecision)));
}

function renderAileen(){
  const a=data.aileen;
  $("#aileenView").innerHTML = `
    <article class="aileen-hero">
      <span class="status-pill status-pill--purple">${esc(a.status)}</span>
      <h3>Project Aileen</h3>
      <p>${esc(a.purpose)}</p>
      <p><strong>Core hypothesis:</strong> ${esc(a.hypothesis)}</p>
    </article>
    <div class="aileen-side">
      <article class="info-card"><span class="section-kicker">August focus</span><h3>Validation Plan</h3><p>${esc(a.august)}</p></article>
      <article class="info-card"><span class="section-kicker">Accountability</span><h3>Owner</h3><p>${esc(a.owner)}</p></article>
      <article class="info-card"><span class="section-kicker">Decision gate</span><h3>What leadership needs to learn</h3><p>Whether the opportunity is differentiated, repeatable, and worth continued investment.</p></article>
    </div>`;
}

function renderAll(){
  renderSidebar();
  renderProgress();
  renderMetrics();
  renderTech("techOverview",true);
  renderTech("techFull",false);
  renderMatrix("matrixOverview","parkingOverview");
  renderMatrix("matrixFull","parkingFull");
  renderMvps();
  renderRoadmap();
  renderPriorities();
  renderDecisions();
  renderAileen();
  $$("[data-nav-target]").forEach(btn=>btn.onclick=()=>showPage(btn.dataset.navTarget));
}

function openDialog(title,fields,onSave){
  $("#dialogTitle").textContent=title;
  $("#dialogBody").innerHTML=fields.map(field=>{
    if(field.type==="select"){
      return `<label>${esc(field.label)}<select id="field-${field.key}">${field.options.map(opt=>`<option ${opt===field.value?"selected":""}>${esc(opt)}</option>`).join("")}</select></label>`;
    }
    if(field.type==="textarea"){
      return `<label>${esc(field.label)}<textarea id="field-${field.key}">${esc(field.value||"")}</textarea></label>`;
    }
    return `<label>${esc(field.label)}<input id="field-${field.key}" value="${esc(field.value||"")}"></label>`;
  }).join("");
  $("#dialogSaveBtn").onclick=()=>{
    const values={};
    fields.forEach(field=>values[field.key]=$(`#field-${field.key}`).value);
    onSave(values);
    $("#editorDialog").close();
    scheduleSave();
    renderAll();
  };
  $("#editorDialog").showModal();
}

function openTechDialog(id=null){
  const item=id?data.tech.find(x=>x.id===id):null;
  openDialog(item?"Edit tech item":"Add tech item",[
    {label:"Name",key:"name",value:item?.name||""},
    {label:"Category",key:"category",type:"select",options:data.techCategories,value:item?.category||data.techCategories[0]},
    {label:"Type",key:"type",type:"select",options:["established","growth"],value:item?.type||"established"}
  ],values=>item?Object.assign(item,values):data.tech.push({id:uid("t"),...values}));
}

function openMatrixDialog(id=null){
  const item=id?data.matrix.find(x=>x.id===id):null;
  openDialog(item?"Edit initiative":"Add initiative",[
    {label:"Initiative",key:"name",value:item?.name||""},
    {label:"Owner",key:"owner",value:item?.owner||""},
    {label:"Quadrant",key:"quadrant",type:"select",options:["quick","strategic","maintain","pause","parking"],value:item?.quadrant||"quick"}
  ],values=>item?Object.assign(item,values):data.matrix.push({id:uid("m"),...values}));
}

function openMvpDialog(id=null){
  const item=id?data.mvps.find(x=>x.id===id):null;
  openDialog(item?"Edit MVP":"Add MVP",[
    {label:"Name",key:"name",value:item?.name||""},
    {label:"Status",key:"status",value:item?.status||"MVP ESTABLISHED"},
    {label:"Description",key:"description",type:"textarea",value:item?.description||""},
    {label:"Live URL",key:"url",value:item?.url||"#"}
  ],values=>item?Object.assign(item,values):data.mvps.push({id:uid("v"),...values}));
}

function openAgentDialog(){
  openDialog("Add agent",[
    {label:"Agent name",key:"name"},
    {label:"Status",key:"status",type:"select",options:["MVP ESTABLISHED","DEVELOPMENT","CONCEPT","MVP DEFINITION","EXPANSION","OPERATIONAL"],value:"CONCEPT"},
    {label:"Owner",key:"owner"},
    {label:"Target",key:"target"},
    {label:"Notes",key:"notes"}
  ],values=>data.agents.push({id:uid("a"),...values}));
}

function openPriorityDialog(id=null){
  const item=id?data.priorities.find(x=>x.id===id):null;
  openDialog(item?"Edit priority":"Add priority",[
    {label:"Title",key:"title",value:item?.title||""},
    {label:"Description",key:"description",type:"textarea",value:item?.description||""},
    {label:"Owner",key:"owner",value:item?.owner||""},
    {label:"Level",key:"level",type:"select",options:["HIGH","MEDIUM","LOW"],value:item?.level||"MEDIUM"}
  ],values=>item?Object.assign(item,values):data.priorities.push({id:uid("p"),...values}));
}

function openDecisionDialog(id=null){
  const item=id?data.decisions.find(x=>x.id===id):null;
  openDialog(item?"Edit decision":"Add decision",[
    {label:"Decision",key:"title",value:item?.title||""},
    {label:"Owner",key:"owner",value:item?.owner||""},
    {label:"Status",key:"status",value:item?.status||"Committed"},
    {label:"Date",key:"date",value:item?.date||data.workshop.date}
  ],values=>item?Object.assign(item,values):data.decisions.push({id:uid("d"),...values}));
}

function openAileenDialog(){
  const a=data.aileen;
  openDialog("Edit Project Aileen",[
    {label:"Purpose",key:"purpose",type:"textarea",value:a.purpose},
    {label:"Hypothesis",key:"hypothesis",type:"textarea",value:a.hypothesis},
    {label:"August focus",key:"august",type:"textarea",value:a.august},
    {label:"Owner",key:"owner",value:a.owner},
    {label:"Status",key:"status",value:a.status}
  ],values=>Object.assign(a,values));
}

function addCategory(){
  openDialog("Add tech category",[{label:"Category name",key:"name"}],({name})=>{
    const clean=name.trim();
    if(clean && !data.techCategories.includes(clean)) data.techCategories.push(clean);
  });
}

function renderPresentation(){
  const stages = [
    ["Current State",()=>`<div class="presentation-frame"><span class="section-kicker">Stage 01</span><h1>Current Ecosystem</h1><div class="card"><div id="presentationTech" class="tech-grid tech-grid--workspace"></div></div></div>`],
    ["Prioritization",()=>`<div class="presentation-frame"><span class="section-kicker">Stage 02</span><h1>What deserves focus?</h1><div class="card"><div class="matrix-shell matrix-shell--large"><div id="presentationMatrix" class="matrix-grid"></div><div class="parking-lot parking-lot--large"><span class="parking-lot__title">Parking Lot</span><div id="presentationParking" data-quadrant="parking"></div></div></div></div></div>`],
    ["MVP Review",()=>`<div class="presentation-frame"><span class="section-kicker">Stage 03</span><h1>Working proof</h1><div id="presentationMvps" class="mvp-grid mvp-grid--full"></div></div>`],
    ["Roadmap",()=>`<div class="presentation-frame"><span class="section-kicker">Stage 04</span><h1>AI Agent Roadmap</h1><div class="card"><div id="presentationRoadmap" class="roadmap-list"></div></div></div>`],
    ["Commitments",()=>`<div class="presentation-frame"><span class="section-kicker">Stage 05</span><h1>August commitments</h1><div id="presentationPriorities" class="priority-board"></div></div>`]
  ];
  const [label,markup] = stages[presentationIndex];
  $("#workshopModeStageLabel").textContent=label;
  $("#workshopModeContent").innerHTML=markup();
  if(presentationIndex===0) renderTech("presentationTech",false);
  if(presentationIndex===1) renderMatrix("presentationMatrix","presentationParking");
  if(presentationIndex===2){
    $("#presentationMvps").innerHTML=$("#mvpFull").innerHTML;
    $$("[data-edit-mvp]",$("#presentationMvps")).forEach(btn=>btn.remove());
  }
  if(presentationIndex===3) $("#presentationRoadmap").innerHTML=$("#roadmapOverview").innerHTML;
  if(presentationIndex===4) $("#presentationPriorities").innerHTML=$("#priorityFull").innerHTML;
  $("#workshopPrevBtn").disabled=presentationIndex===0;
  $("#workshopNextBtn").textContent=presentationIndex===stages.length-1?"Finish":"Next →";
}

function wireEvents(){
  $("#signInBtn").addEventListener("click",async()=>{
    $("#authError").textContent="";
    $("#signInBtn").disabled=true;
    const {error}=await sb.auth.signInWithPassword({email:$("#authEmail").value.trim(),password:$("#authPassword").value});
    $("#signInBtn").disabled=false;
    if(error){$("#authError").textContent=error.message;return;}
    await bootAuthenticated();
  });
  $("#authPassword").addEventListener("keydown",e=>{if(e.key==="Enter")$("#signInBtn").click()});
  $("#signOutBtn").addEventListener("click",async()=>{await sb.auth.signOut();location.reload()});
  $("#dialogCloseBtn").onclick=$("#dialogCancelBtn").onclick=()=>$("#editorDialog").close();
  $("#dataCloseBtn").onclick=()=>$("#dataDialog").close();
  $("#addTechBtn").onclick=()=>openTechDialog();
  $("#addCategoryBtn").onclick=addCategory;
  $("#addMatrixBtn").onclick=()=>openMatrixDialog();
  $("#addMvpBtn").onclick=()=>openMvpDialog();
  $("#addAgentBtn").onclick=openAgentDialog;
  $("#addPriorityBtn").onclick=()=>openPriorityDialog();
  $("#addDecisionBtn").onclick=()=>openDecisionDialog();
  $("#editAileenBtn").onclick=openAileenDialog;
  $("#dataBtn").onclick=()=>{$("#dataTextarea").value=JSON.stringify(data,null,2);$("#dataDialog").showModal()};
  $("#importJsonBtn").onclick=()=>{
    try{data=JSON.parse($("#dataTextarea").value);scheduleSave();renderAll();$("#dataDialog").close();toast("Workshop backup imported.");}
    catch{toast("That JSON could not be imported.");}
  };
  $("#downloadJsonBtn").onclick=()=>{
    const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="nolie-workshop-backup.json";a.click();URL.revokeObjectURL(url);
  };
  $("#workshopModeBtn").onclick=()=>{presentationIndex=Math.max(0,data.workshop.stage-1);$("#workshopMode").classList.remove("is-hidden");renderPresentation()};
  $("#closeWorkshopModeBtn").onclick=()=>$("#workshopMode").classList.add("is-hidden");
  $("#workshopPrevBtn").onclick=()=>{presentationIndex=Math.max(0,presentationIndex-1);renderPresentation()};
  $("#workshopNextBtn").onclick=()=>{
    if(presentationIndex>=4){$("#workshopMode").classList.add("is-hidden");return;}
    presentationIndex++;data.workshop.stage=presentationIndex+1;scheduleSave();renderPresentation();renderProgress();
  };
}

async function bootAuthenticated(){
  $("#authScreen").classList.add("is-hidden");
  $("#appShell").classList.remove("is-hidden");
  await loadWorkshop();
}

async function init(){
  renderNav();
  wireEvents();
  const {data:{session}}=await sb.auth.getSession();
  if(session) await bootAuthenticated();
  else setSaveState("Sign in required");
}

init().catch(error=>{
  console.error(error);
  $("#authError").textContent=error.message;
  $("#authScreen").classList.remove("is-hidden");
});

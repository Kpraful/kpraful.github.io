// The two work views describe the actual projects. Games use separate sample data.
const work={
 backend:{
  title:"Backend & cloud",
  skills:"Python · FastAPI · PostgreSQL · Azure · Terraform · Kubernetes",
  projects:[
   {
    title:"Multi-tenant Azure platform",company:"BCG X",game:"cloud",
    metric:"10,000+",unit:"users across 10+ tenants",
    summary:"I designed shared hosting that cut six-month costs per client from $6,000 to $1,200–$2,000.",
    detail:"I designed the platform to host up to five clients on a server. I used Okta groups to check access before FastAPI opened a PostgreSQL connection. Clients could also choose a dedicated environment.",
    tools:"FastAPI · PostgreSQL · Okta · Azure · Kubernetes"
   },
   {
    title:"Client onboarding",company:"BCG X",
    metric:"1–2 hours",unit:"down from 7–10 days",
    summary:"I automated setup so admins could launch a private Azure workspace from the app.",
    detail:"I automated the infrastructure with six reusable Terraform modules. Azure setup took about 30 minutes of the full onboarding time. I also cut offboarding from 6–7 days to 1–2 hours.",
    tools:"Terraform · Azure Key Vault · Azure Monitor"
   },
   {
    title:"Document search",company:"BCG X",
    metric:"Weeks → hours",unit:"to index a client’s files",
    summary:"I built a RAG pipeline to search 50–100 research files per client, including charts in slides.",
    detail:"I queued each file independently, used vision models to read slides and grouped related material across decks. A failed job could run again without duplicating search results.",
    tools:"Azure Queue Storage · Container Apps Jobs · Embeddings · DBSCAN"
   },
   {
    title:"Virtual machine self-service",company:"Infosys",
    metric:"~40% less",unit:"manual setup work",
    summary:"My app let developers create a virtual machine and connect with their own SSH key.",
    detail:"I built the React interface and Flask API, then automated SSH setup with Bash. I connected the service to HashiCorp Vault for credentials and certificates.",
    tools:"React · Flask · Bash · HashiCorp Vault"
   },
   {
    title:"Python library reliability",company:"Infosys",
    metric:"20% → 70%",unit:"test coverage",
    summary:"I added features and automated checks to keep the library working on Python 3.8–3.11.",
    detail:"I fixed compatibility issues and expanded the tests to exercise more of the library’s code. I also improved logging to help developers trace failures.",
    tools:"Python · Poetry · Flake8 · Black · CI/CD"
   }
  ]
 },
 ai:{
  title:"AI products",
  skills:"Python · LangGraph · FastMCP · pgvector · Claude · React",
  projects:[
   {
    title:"Virtual consumer panel",company:"BCG X",game:"coffee",
    metric:"~20× lower",unit:"model cost per question",
    summary:"I built an app that uses past surveys to test demand for a product before launch.",
    detail:"I built the application end to end, from the survey upload and chat to the simulation engine. I grouped about 6,000 respondents into 250–300 profiles. Against real answers from 4,662 people on nine held-out questions, I raised average distribution overlap from 80% to 86.4%.",
    tools:"React · TypeScript · FastAPI · LangGraph · PostgreSQL"
   },
   {
    title:"Market research tools",company:"BCG X",
    metric:"39 tools",unit:"across 6 business areas",
    summary:"My MCP server lets teams search studies and create product briefs in Claude or Gemini.",
    detail:"I built the server in FastMCP and checked Okta permissions on every call. I tested that it refused requests for another client’s data. I added tracing and error handling across all 39 tools.",
    tools:"FastMCP · Okta · Azure Kubernetes Service"
   },
   {
    title:"AI upload diagnostics",company:"BCG X",game:"audit",
    metric:"~90%",unit:"of observed errors caught",
    summary:"I built an agent that pinpoints errors in under 90 seconds across five upload types.",
    detail:"I gave the agent six read-only tools to verify suspected problems against the original file before reporting them. I added timeouts, fallback models and a final validation step.",
    tools:"Python · Pydantic · LLM tool calling"
   },
   {
    title:"Public sector proposal assistant",company:"BCG X",game:"bid",
    metric:"5 workflows",unit:"for bid teams",
    summary:"My assistant assesses tenders, drafts bids and finds qualified staff using CV evidence.",
    detail:"I built all five workflows, from bid qualification and strategy to drafting, review and staffing. I connected regional SharePoint libraries to Claude and mapped drafts to evaluation criteria. For staffing, I verified the project quotes behind each match.",
    tools:"Claude · FastMCP · FastAPI · pgvector · BM25 · React"
   },
   {
    title:"Insurer risk analysis",company:"BCG X",game:"radar",
    metric:"7 views",unit:"plus PowerPoint export",
    summary:"I built a tool to compare insurers, explain financial risks and export the evidence to slides.",
    detail:"I calculated scores from financial statements in Python and published reviewed results to SharePoint. I checked that Claude and the exported slides used the same version of the data.",
    tools:"Python · Claude Desktop · SharePoint · PowerPoint"
   }
  ]
 }
};
let overviewReturn=null;
function workPage(id,restore){
 const category=work[id];
 all(".categories button").forEach(b=>toggle(b,b.dataset.open===id));
 body.innerHTML=`<h2 id="heading">${category.title}</h2>
 <p class="skills">${category.skills.split(" · ").map(skill=>`<span>${skill}</span>`).join("")}</p>
 <section class="worklist" aria-label="Selected projects">${category.projects.map((p,i)=>`
   <article class="case">
     <button class="case-head" aria-expanded="false" aria-controls="note-${i}" aria-describedby="brief-${i}">
       <span class="measure"><b>${p.metric}</b><small>${p.unit}</small></span>
       <span class="case-title"><strong>${p.title}</strong><small>${p.company}</small></span>
       <span class="chevron">${icon("arrow")}</span>
     </button>
     <p class="brief" id="brief-${i}">${p.summary}</p>
     ${p.game?`<button class="try" data-open="${p.game}" aria-label="Play ${games[p.game].name}">${icon("game")}<span>Play</span></button>`:""}
     <div hidden class="note" id="note-${i}"><p>${p.detail}</p><p>${p.tools}</p></div>
   </article>`).join("")}</section>`;
 all(".case-head").forEach((btn,i)=>{
   const note=$("#note-"+i);
   function expand(open){
     note.hidden=!open;
     btn.setAttribute("aria-expanded",String(open));
   }
   if(restore?.expanded.includes(i))expand(true);
   btn.onclick=()=>{
     expand(note.hidden);
     if(!note.hidden)note.scrollIntoView({block:"nearest",behavior:reduced.matches?"instant":"smooth"});
   };
 });
}

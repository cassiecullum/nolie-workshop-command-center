export const defaultData = {
  workshop:{
    owner:"Cassie Cullum",
    facilitator:"Livia Vera",
    date:"July 28, 2026",
    next:"August 4, 2026",
    stage:1
  },
  techCategories:[
    "Strategy & Insights",
    "Creative",
    "Media",
    "CRM",
    "SEO",
    "Data"
  ],
  tech:[
    {id:"t1",name:"Semrush",category:"Strategy & Insights",type:"established"},
    {id:"t2",name:"Google Analytics 4",category:"Strategy & Insights",type:"established"},
    {id:"t3",name:"ChatGPT",category:"Strategy & Insights",type:"established"},
    {id:"t4",name:"Canva",category:"Creative",type:"established"},
    {id:"t5",name:"ChatGPT",category:"Creative",type:"established"},
    {id:"t6",name:"Proposal + Pitch Agent",category:"Creative",type:"growth"},
    {id:"t7",name:"Google Ads",category:"Media",type:"established"},
    {id:"t8",name:"LinkedIn Ads",category:"Media",type:"established"},
    {id:"t9",name:"Buying Signals Agent",category:"Media",type:"growth"},
    {id:"t10",name:"Mailchimp",category:"CRM",type:"established"},
    {id:"t11",name:"No formal CRM",category:"CRM",type:"established"},
    {id:"t12",name:"Internal Knowledge Agent",category:"CRM",type:"growth"},
    {id:"t13",name:"Semrush",category:"SEO",type:"established"},
    {id:"t14",name:"ChatGPT",category:"SEO",type:"established"},
    {id:"t15",name:"Google Analytics 4",category:"Data",type:"established"},
    {id:"t16",name:"Operational Intelligence Agent",category:"Data",type:"growth"},
    {id:"t17",name:"Leadership Recommendation Agent",category:"Data",type:"growth"}
  ],
  matrix:[
    {id:"m1",name:"Internal AI Workspace",quadrant:"quick",owner:"Cassie"},
    {id:"m2",name:"Knowledge Management",quadrant:"quick",owner:"Cassie"},
    {id:"m3",name:"Operational Intelligence",quadrant:"strategic",owner:"Cassie"},
    {id:"m4",name:"AI Prospecting Engine",quadrant:"strategic",owner:"Lia"},
    {id:"m5",name:"LinkedIn Buying Signals",quadrant:"strategic",owner:"Lia"},
    {id:"m6",name:"Internal Operating Model",quadrant:"maintain",owner:"Leadership"},
    {id:"m7",name:"Project Aileen",quadrant:"strategic",owner:"Livia"},
    {id:"m8",name:"NoLie Labs",quadrant:"parking",owner:"TBD"}
  ],
  mvps:[
    {
      id:"v1",
      name:"Operational Intelligence Dashboard",
      status:"MVP ESTABLISHED",
      description:"A centralized operating view for priorities, ownership, capacity, initiatives, and protocols.",
      url:"https://cassiecullum.github.io/agency-operations-hub/"
    },
    {
      id:"v2",
      name:"Internal Knowledge Base Agent",
      status:"MVP ESTABLISHED",
      description:"An AI-powered knowledge assistant grounded in internal documents, processes, and operating knowledge.",
      url:"#"
    }
  ],
  agents:[
    {id:"a1",name:"Internal Knowledge + Process Agent",status:"MVP ESTABLISHED",owner:"Cassie",target:"Q3 2026",notes:"Initial MVP validated"},
    {id:"a2",name:"LinkedIn Research + Buying Signals Agent",status:"DEVELOPMENT",owner:"Lia",target:"August 2026",notes:"Pipeline intelligence"},
    {id:"a3",name:"Proposal + Pitch Agent",status:"DEVELOPMENT",owner:"Lia",target:"September 2026",notes:"Reusable pitch workflow"},
    {id:"a4",name:"Operational Intelligence Agent",status:"DEVELOPMENT",owner:"Cassie",target:"August 2026",notes:"Leadership feedback loop"},
    {id:"a5",name:"Leadership Recommendation Agent",status:"CONCEPT",owner:"Livia",target:"Q4 2026",notes:"Decision support"},
    {id:"a6",name:"Media Buying Agent",status:"MVP DEFINITION",owner:"Lia",target:"EOW",notes:"August focus"}
  ],
  priorities:[
    {id:"p1",title:"Media Buying Agent MVP",description:"Establish the MVP definition by end of week and dedicate Lia's August NoLie time to automated media buying expansion.",owner:"Lia",level:"HIGH"},
    {id:"p2",title:"Operational Intelligence Evolution",description:"Incorporate workshop feedback and define the next iteration of the operational dashboard and agent.",owner:"Cassie",level:"MEDIUM"},
    {id:"p3",title:"Knowledge Base Agent Enhancements",description:"Refine based on feedback and expand the source set, coverage, and usefulness.",owner:"Cassie",level:"MEDIUM"},
    {id:"p4",title:"Project Aileen Validation",description:"Advance the strategic bet with clear hypotheses, validation activities, ownership, and a decision gate.",owner:"Livia",level:"MEDIUM"}
  ],
  decisions:[
    {id:"d1",title:"Define the Media Buying Agent MVP by end of week",owner:"Lia",status:"Committed",date:"July 28, 2026"},
    {id:"d2",title:"Dedicate Lia's August NoLie time to automated media buying expansion",owner:"Lia",status:"Committed",date:"July 28, 2026"}
  ],
  aileen:{
    purpose:"Validate Project Aileen as a focused strategic growth bet.",
    hypothesis:"A tightly scoped AI-led initiative can create a differentiated, repeatable growth capability for NoLie.",
    august:"Define the validation plan, required inputs, ownership, learning goals, and the next decision gate.",
    owner:"Livia",
    status:"Strategic Bet"
  }
};
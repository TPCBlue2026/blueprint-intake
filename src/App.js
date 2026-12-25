import React, { useState, useEffect } from "react";

const D='#252630',BG='#FBF8F6',TX='#252630',MU='#625D59',BO='rgba(37,38,48,0.12)';
const FORMSPREE='https://formspree.io/f/xgoqqepp';

const BP_META = {
  quote:        { name:'Quote Blueprint',        color:'#062372', cta:'Get a Free Quote',     industry:'local service businesses' },
  consultation: { name:'Consultation Blueprint', color:'#062372', cta:'Book a Call',           industry:'coaches, consultants, therapists, advisors' },
  booking:      { name:'Booking Blueprint',      color:'#062372', cta:'Book an Appointment',  industry:'salons, spas, appointment-based businesses' },
  inquiry:      { name:'Inquiry Blueprint',      color:'#062372', cta:'Start Your Inquiry',   industry:'photographers, event vendors, creative businesses' },
  shop:         { name:'Shop Blueprint',         color:'#062372', cta:'Shop Now',             industry:'makers, artisans, product-based businesses' },
  speaker:      { name:'Speaker Blueprint',      color:'#062372', cta:'Inquire About Booking', industry:'professional speakers, trainers, and workshop facilitators' },
};

function getBlueprintPages(bp, tier) {
  const allEmerge = {
    quote: QUOTE_EMERGE, consultation: CONSULTATION_EMERGE,
    booking: BOOKING_EMERGE, inquiry: INQUIRY_EMERGE, shop: SHOP_EMERGE,
    speaker: SPEAKER_BLUEPRINT,
  };
  const allElevate = {
    quote: QUOTE_ELEVATE, consultation: CONSULTATION_ELEVATE,
    booking: BOOKING_ELEVATE, inquiry: INQUIRY_ELEVATE, shop: SHOP_ELEVATE,
    speaker: SPEAKER_BLUEPRINT,
  };
  const pages=tier === 'elevate' ? (allElevate[bp] || allElevate.quote) : (allEmerge[bp] || allEmerge.quote);
  if(!ACTIVE_BLUEPRINTS.includes(bp))return pages;
  return pages.map(page=>({...page,sections:[...page.sections,...(EXTRA_SECTIONS[bp]?.[page.id]||[])]}));
}

const EXTRA_SECTIONS={
 consultation:{bookcall:[{id:'before_book',name:'Before you book',sub:'Help visitors know whether this conversation is right for them',why:'Set expectations about who the call serves, preparation, cost, and the next step.',fields:[{id:'fit',label:'Who the call is for',type:'textarea',guidance:'25–50 words',ph:'Describe the right fit without excluding people unfairly.'},{id:'prep',label:'What to prepare and whether there is a fee',type:'textarea',guidance:'15–40 words',ph:'Confirm actual details from Business Details.'}]}]},
 booking:{services:[{id:'before_appointment',name:'Before your appointment',sub:'First-time visitor guidance',why:'Explain preparation, location, and how to choose a service.',fields:[{id:'choose',label:'How to choose the right appointment',type:'textarea',guidance:'30–60 words',ph:'Help a first-time client pick the right service.'},{id:'prepare',label:'Preparation and arrival details',type:'textarea',guidance:'30–60 words',ph:'Use your confirmed policies and location.'}]}]},
 quote:{services:[{id:'quote_factors',name:'What affects your quote',sub:'Set expectations without guessing prices',why:'Explain which job factors change the estimate and whether there are minimums.',fields:[{id:'factors',label:'What determines the quote',type:'textarea',guidance:'40–70 words',ph:'Size, scope, materials, access, timeline, etc., only if accurate.'},{id:'minimum',label:'Minimum job or estimate fee note (if applicable)',type:'textarea',guidance:'Optional',ph:'Leave blank if not applicable.'}]}]},
 inquiry:{inquire:[{id:'project_fit',name:'Is this the right fit?',sub:'Project qualification before submission',why:'Help visitors determine whether to inquire based on project type, budget, and timeline.',fields:[{id:'fit',label:'Projects that are a good fit',type:'textarea',guidance:'30–60 words',ph:'Use your confirmed services and project criteria.'},{id:'timing',label:'Budget and timing expectations (if applicable)',type:'textarea',guidance:'20–50 words',ph:'Only include confirmed minimums and lead times.'}]}]},
};
// The learning prompt is copied into the client's chosen AI conversation before any section prompts.
const PROFILE_LABELS = [
  ['biz','Business name'],['owner','Owner / primary contact'],['type','Business type'],
  ['area','Location / service area'],['since','Year established'],['ideal','Ideal customer'],
  ['differentiator','What makes this business different'],['tone','Preferred writing voice'],
  ['email','Public business email'],['phone','Public business phone'],
  ['address','Public business address'],['existingUrl','Existing website'],
  ['otherLinks','Other online presence'],['existingColors','Existing brand colors'],
  ['existingFonts','Existing brand fonts'],['inspoLove','Visual inspiration they like'],
  ['inspoAvoid','Visual approaches to avoid'],['anythingElse','Additional business context'],
];
const BUSINESS_QUESTIONS = {
  shared:[
    {id:'services',label:'What services or packages do you actually offer?',hint:'List each service and explain what is included. These facts will be used across your website.',kind:'services'},
    {id:'audience',label:'Who is each service best suited for?',hint:'Include any situations or clients you do not serve.'},
    {id:'process',label:'What happens from first contact through completing the work?',hint:'Describe the real steps, not a polished marketing version.',kind:'process'},
    {id:'pricing',label:'How do you charge and what can customers expect?',hint:'Include confirmed starting prices, rates, or how pricing is determined.',kind:'pricing'},
    {id:'proof',label:'What evidence of your work can you share?',hint:'Reviews, projects, results you can verify, credentials, or examples. It is fine to be new.'},
    {id:'questions',label:'What do customers ask or worry about most?',hint:'List questions you already hear or expect based on your actual services. If you are new, say so.'},
    {id:'response',label:'What happens immediately after someone takes the website’s main action?',hint:'Include how you respond and the realistic timeframe.',kind:'process'},
  ],
  quote:[
    {id:'serviceArea',label:'Which locations and types of jobs do you accept?'},
    {id:'minimums',label:'Are there minimum job sizes, exclusions, or eligibility requirements?',kind:'pricing'},
    {id:'estimates',label:'How are estimates prepared? Are they free, remote, or on-site?',kind:'pricing'},
    {id:'factors',label:'What affects the final quote?',hint:'Examples: job size, materials, condition, travel, urgency.',kind:'pricing'},
    {id:'validity',label:'How long are quotes valid, and what happens after acceptance?',kind:'process'},
  ],
  consultation:[
    {id:'fit',label:'Who is a good fit for a consultation, and who is not?'},
    {id:'call',label:'How long is the first call, where does it happen, and is preparation needed?',kind:'process'},
    {id:'afterCall',label:'What do you recommend or send after the call, and when?',kind:'process'},
    {id:'engagement',label:'What do clients receive, and how long do engagements typically last?',kind:'services'},
  ],
  booking:[
    {id:'appointments',label:'What are the durations, prices, and inclusions of each appointment?',kind:'services'},
    {id:'location',label:'Where do appointments take place, and what should clients know about arrival?'},
    {id:'preparation',label:'How should clients prepare, and is there any aftercare?',kind:'process'},
    {id:'cancellation',label:'What is your cancellation and rescheduling policy?',kind:'policy'},
    {id:'deposits',label:'Do you require deposits, and how are late arrivals or no-shows handled?',kind:'policy'},
    {id:'bookingTool',label:'Which client-managed booking tool or link do you use?',hint:'Name the booking tool and include its link if you use one; otherwise explain your established booking process.'},
  ],
  inquiry:[
    {id:'projects',label:'What project types and deliverables do you accept?',kind:'services'},
    {id:'fit',label:'Which projects are a strong fit, and which are outside your scope?'},
    {id:'budget',label:'Do you have a starting investment or minimum project budget?',kind:'pricing'},
    {id:'timing',label:'How far in advance should clients inquire, and what is your availability?',kind:'process'},
    {id:'selection',label:'How do you review and select inquiries?',kind:'process'},
    {id:'portfolio',label:'Which projects can you show, and what was your role in each?',hint:'Include project type, brief context, and any permitted client details.'},
  ],
};
const ACTIVE_BLUEPRINTS=['quote','consultation','booking','inquiry'];
function detailQuestions(bpKey){return [...BUSINESS_QUESTIONS.shared,...(BUSINESS_QUESTIONS[bpKey]||[])];}
// Facts are captured here, not developed by AI. Retain the existing answer IDs and shape.
function detailAnswer(details,id){
  const value=details[id]||{};
  return value.mode==='later'?'':String(value.answer||'').trim();
}
function BusinessDetailsStep({details,setDetails,bpKey,onBack,onNext}){
  const questions=detailQuestions(bpKey);
  const setAnswer=(id,answer)=>setDetails(old=>({...old,[id]:{answer,mode:'ready'}}));
  return <div className="tpc-stage" style={{flex:1,overflowY:'auto',padding:'32px 22px 70px',background:'#FBF8F6'}}><div style={{maxWidth:840,margin:'0 auto'}}>
    <div className="tpc-eyebrow">Getting to know your business</div>
    <h1 className="tpc-heading">Tell us how your business works.</h1>
    <p className="tpc-intro">Your Business Profile introduced your business. Now document the services you offer, who they're for, how you work, and what customers can expect. These should be details you've already established, even if you're preparing to welcome your very first client.</p>
    <div className="tpc-note"><strong>Why this matters:</strong> Together, your Business Profile and these answers create a personalized Business Learning Prompt for your chosen AI. It will help you write website content from your actual business facts without having to repeat them for every page. You can also complete the entire content guide without AI.</div>
    <p style={{fontSize:13,lineHeight:1.7,color:'#625D59'}}>Short notes and bullet points are fine; they don't need to sound like website copy. If a question doesn't apply, write "Not applicable" and explain if helpful. If you don't have reviews or completed projects yet, say so. If a core business detail is still undecided, flag it and discuss it with Victoria before your website is built. Don't guess or use AI to make up an answer.</p>
    {questions.map(q=><div key={q.id} className="tpc-question">
      <label htmlFor={'business-detail-'+q.id} style={{display:'block',fontSize:18,fontWeight:550,margin:'0 0 6px'}}>{q.label}</label>
      {q.hint&&<p style={{fontSize:13,color:'#625D59',lineHeight:1.6,marginBottom:13}}>{q.hint}</p>}
      <textarea id={'business-detail-'+q.id} style={{...st.input,minHeight:100,lineHeight:1.65,resize:'vertical'}} value={detailAnswer(details,q.id)} onChange={e=>setAnswer(q.id,e.target.value)} placeholder="Write your actual business details here. Short notes or bullet points are fine."/>
    </div>)}
    <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12,marginTop:26}}><button className="tpc-secondary" onClick={onBack}>← Business Profile</button><button className="tpc-primary" onClick={onNext}>Create my AI Learning Prompt →</button></div>
  </div></div>;
}
function primaryAction(bpKey){
  return bpKey==='quote'?'Request a quote':({consultation:'Book a consultation call',booking:'Book an appointment',inquiry:'Submit a project inquiry',shop:'Shop products',speaker:'Submit a speaking inquiry'}[bpKey]||'Contact the business');
}
function buildLearningPrompt(profile,bpKey,tier,details={}){
  const facts=PROFILE_LABELS.map(([k,label])=>label+': '+(String(profile[k]||'').trim()||'Not provided')).join('\n');
  const detailFacts=ACTIVE_BLUEPRINTS.includes(bpKey)?detailQuestions(bpKey).map(q=>q.label+'\n'+(detailAnswer(details,q.id)||'NOT PROVIDED — do not assume an answer')).join('\n\n'):'No separate business details questionnaire for this website; refer to my Business Profile and ask for specific established facts when needed.';
  const action=primaryAction(bpKey);
  return `You are my website content writing partner. I am preparing the content for my business website. Its main purpose is to help the right prospective customer take this action: ${action}.

I have gathered the information below so you can understand my business before we begin writing individual website sections. Your role is to help me communicate the business I have already established, not to develop a business plan, choose new services, set prices or policies, or make business decisions for me.

BUSINESS PROFILE
${facts}

BUSINESS DETAILS
${detailFacts}

HOW WE WILL WORK TOGETHER
1. Keep these facts as the reference for this conversation. I will send a separate prompt for each website section I need help writing. Use the information relevant to that specific section, and remember any corrections I make later.
2. Write for my actual customers, in my preferred voice. Make the content clear, specific, human, and appropriate for the page. Explain my services, scope, fit, benefits and next steps using established facts rather than generic marketing language.
3. Never invent services, prices, policies, credentials, results, testimonials, guarantees, response times, availability, or personal history. A blank, "not provided", "not applicable", or undecided answer is not permission to infer a fact. If something essential is missing, ask me a focused question for the actual information and wait for my answer. If the fact isn't established, mark it for confirmation or omit it instead of recommending a business decision.
4. Keep the visitor's next step consistent with the website's main action: ${action}. Only say an estimate or consultation is free, no-obligation, or guaranteed if I have explicitly confirmed that.
5. Follow the particular instructions, requested options, field labels, lengths and formats in each section prompt. For creative copy, provide the requested distinct wording options based on the same facts. For factual or operational content, don't create alternative facts: provide one accurate version. When editing a real customer review, preserve the reviewer's meaning and attribution.
6. I will review and select the wording I want to use, then paste it into the corresponding content-guide fields. Don't write other sections unasked, and don't treat your earlier draft language as new confirmed business information.

FOR NOW
Do not draft any website sections yet. Briefly summarize what you understand about my business, services, ideal customers, tone, and the main action visitors should take. If a critical business detail is unclear, flag it for me without trying to establish it yourself. Then tell me you're ready for my first section-specific writing prompt.`;
}

// Section prompts are deliberately written around the visitor's question and the actual fields.
// Each entry specifies the writing job, number of alternative phrasings, and relevant fact IDs.
const AI_SECTION_GUIDES={
  hero:{task:'Introduce the business in the first screen. Use a concrete headline that says what the business does and for whom; use the subheadline to explain a real benefit or difference rather than repeating the headline. Write an action-oriented CTA matching the actual next step. Any credibility line must be supported by a genuine fact.',count:5,facts:['services','audience','proof','response']},
  abouthero:{task:'Give the About page an opening headline that makes the owner and their reason for doing the work feel approachable. Use a specific detail from their background, values, location or approach. This is an introduction to their story, not another services headline.',count:5,facts:['proof','audience']},
  svchero:{task:'Write the Services page headline and short invitation to explore the menu. Make it clear what kinds of services are available and help visitors recognize the offering that fits their needs. Do not repeat the homepage pitch or name services that are not offered.',count:3,facts:['services','audience']},
  quotehero:{task:'Write a short headline for someone ready to request an estimate. Set the expectation that they will describe their job so the business can prepare a quote. Do not promise instant, free or no-obligation estimates unless confirmed.',count:5,facts:['estimates','factors','response']},
  bookhero:{task:'Write an inviting Book a Call headline that reflects the actual purpose of the initial consultation. Make the first conversation feel clear and approachable without implying that booking a call is a commitment, diagnosis, or guarantee of acceptance.',count:5,facts:['fit','call','afterCall']},
  inquirehero:{task:'Write an inviting inquiry-page headline for someone considering a real project. Reflect the kinds of work the business accepts and invite the visitor to share their plans. Avoid promising availability or immediate acceptance.',count:5,facts:['projects','fit','timing']},
  conthero:{task:'Write a contact-page headline and brief welcome for general questions. Explain the most appropriate way to reach the business and direct ready-to-act visitors to the main website action. Do not create new contact channels or response promises.',count:3,facts:['response']},
  idx_hero:{task:'Introduce the service index as a useful starting point for comparing the established offerings. The headline should orient the visitor; the subheadline should make it easier to decide which service page to explore.',count:3,facts:['services','audience']},
  trust:{task:'Select brief, specific trust markers from verified experience, qualifications, approved feedback, business history or other evidence already supplied. Keep each marker self-contained and concrete. Provide one set of markers; if there are not enough confirmed facts, give fewer rather than padding the list.',count:1,facts:['proof']},
  svc_ov:{task:'Turn the actual service menu into concise homepage cards. Keep each established service name intact, then write a teaser that explains its scope and why a prospective client might need it. Give alternative descriptions for the same services; do not invent a package, outcome or service name.',count:3,facts:['services','audience']},
  svc_prev:{task:'Create a quick appointment-menu preview. Help visitors distinguish each confirmed appointment by what it includes, who it suits, and when it is appropriate; list only its actual duration and starting price. Vary the descriptions, not the menu or the numbers.',count:3,facts:['services','appointments','audience','pricing']},
  idx_cards:{task:'Convert the established service menu into easy-to-scan index cards. Each card should distinguish its service or existing service category from the others so a visitor knows which detail page to explore. Keep names and categories factual; give alternative teaser wording, not alternative offerings.',count:3,facts:['services','audience','appointments']},
  svclist:{task:'Describe the full established service list, using the exact service names, scope and inclusions. Explain what each service covers and, where requested, who it is for. Make differences between offerings easy to understand; do not imply results or inclusions that were not confirmed.',count:3,facts:['services','audience','pricing']},
  svcdetail:{task:'Write the bookable appointment menu. For each real appointment, describe what takes place and what the customer receives, including only confirmed preparation or eligibility details if helpful. Reproduce the exact duration and price; alternative versions may change the description but not these facts.',count:3,facts:['services','appointments','preparation','pricing']},
  isvc1:{task:'Write the detail page for the first service the owner selected for an individual page. Explain the specific service, its fit, what is included, and the established process if requested. Write a CTA appropriate to that service. If a service-specific FAQ field appears, keep it specific to that one service and preserve any entered questions; suggest only additional useful, answerable FAQs within the field limit.',count:3,facts:['services','audience','process','appointments','questions','pricing']},
  isvc2:{task:'Write the detail page for the second selected service. Show why a customer would choose this service rather than the other established offerings, describe its actual scope and fit, include confirmed practical details requested by the form, and end with the appropriate next step.',count:3,facts:['services','audience','process','appointments','pricing']},
  isvc3:{task:'Write the detail page for the third selected service. Describe the particular need it addresses, what is included and any meaningful distinctions from the other offerings. Use only established details and approach the CTA from the needs of that service’s customer.',count:3,facts:['services','audience','process','appointments','pricing']},
  why_us:{task:'Write differentiator statements based on specific ways the business works. Connect each real distinction to a concrete reason a customer would value it, rather than using empty claims such as best, quality or exceptional service. Keep each statement distinct.',count:3,facts:['proof','process','services']},
  probsol:{task:'Write a pair of short paragraphs: first describe the actual difficulty the ideal client is experiencing without exaggerating it; then explain how the confirmed service helps address it and what the client can reasonably expect to be different. Avoid guaranteed transformations and unsupported promises.',count:3,facts:['audience','services','engagement']},
  process:{task:'Translate the established customer journey into a simple chronological sequence. For each requested step, name the actual action and explain what happens or what the customer needs to do. Do not add unconfirmed stages or timeframes. Use one factual sequence.',count:1,facts:['process','response','estimates','afterCall']},
  inqprocess:{task:'Show the actual sequence from submitting a project inquiry through review, follow-up and the next confirmed step. Explain what the customer should expect at each stage. Avoid implying every project is accepted, reserved or booked automatically.',count:1,facts:['selection','response','timing','process']},
  whattoexpect:{task:'Explain what happens when a visitor schedules and attends the initial consultation. Use the confirmed duration, format, preparation, agenda and next step. Group the real experience into the requested number of concise steps without inventing a new process.',count:1,facts:['call','afterCall','fit','response']},
  inqnote:{task:'Write a short reassurance immediately next to the inquiry form. Address an actual uncertainty about review, follow-up or what submitting means. Do not restate the whole process or promise acceptance, dates, or availability.',count:3,facts:['selection','response','timing']},
  booktrust:{task:'Write a brief reassurance for a visitor who is about to schedule a consultation. Reduce a specific confirmed concern, such as purpose, preparation, fee or what happens afterwards; avoid suggesting the call includes services or guarantees it does not.',count:3,facts:['call','fit','afterCall']},
  homecta:{task:'Write the homepage closing invitation for someone who now understands what the business offers. Pair a concise action-oriented headline with a short button label that describes the actual next step. Do not introduce new promises or a competing action.',count:5,facts:['services','response']},
  aboutcta:{task:'Write a closing CTA for a visitor who has just learned about the owner and the business. Connect the relationship or trust built on the About page to the actual next step. Keep the headline and button complementary, not repetitive.',count:3,facts:['audience','response']},
  svccta:{task:'Write the closing invitation for someone who has reviewed the service options and is ready to find the right fit. Make moving from service information to the real next action straightforward; do not summarize the entire service list.',count:3,facts:['services','audience','response']},
  idx_cta:{task:'Write the closing invitation after a visitor compares service categories. Help someone who knows what they need—or has identified a relevant service—take the confirmed next step; keep the button consistent with the website’s main action.',count:3,facts:['services','response']},
  portcta:{task:'Write a portfolio-page closing invitation that encourages a visitor who connects with the actual work to describe their own project. Refer to the kind of work the business welcomes, without claiming that sample projects were client work or promising similar results.',count:3,facts:['projects','fit','portfolio']},
  invcta:{task:'Write a closing CTA for a visitor who has understood the investment, scope and value. Invite them to inquire about an appropriate project without implying a discount, guaranteed price or confirmed availability.',count:3,facts:['budget','projects','selection']},
  brandstory:{task:'Use the owner’s actual background, origin and product philosophy to write a cohesive brand story. Ask for factual story details if they are absent; do not create an origin story or invent a milestone.',count:3,facts:['services','process']},
  approach:{task:'Describe the owner’s creative or professional approach through real choices they make when delivering their work. Explain why those choices matter to the client. Ask what the owner actually does or believes if the details are missing; avoid poetic but vague language.',count:3,facts:['process','services','projects']},
  workingwme:{task:'Describe what collaboration actually feels like from the client’s point of view: communication, responsibilities, decisions and what the owner does to guide the project. Focus on the lived working experience, not another service description or a fictional testimonial.',count:3,facts:['process','selection','projects']},
  whoiworkwith:{task:'Write a concise description of who the business is best suited to help, using the established audience, needs, readiness and actual service fit. Help visitors recognize themselves without stereotyping, inventing client demographics or changing eligibility.',count:3,facts:['audience','services','fit']},
  policies:{task:'Turn only the owner’s established appointment policies into clear, warm customer-facing language. Keep confirmed cancellation, rescheduling, deposits, lateness and no-show terms exact. If any policy is undecided, omit it and flag it for the owner; do not choose terms or claim legal validity.',count:1,facts:['cancellation','deposits','preparation']},
  idx_policies:{task:'Write a concise reminder of the most important confirmed booking policies for someone browsing services. Preserve exact deadlines, fees and conditions if supplied; do not add new rules or replace the full policy.',count:1,facts:['cancellation','deposits','preparation']},
  quote_factors:{task:'Explain the specific job details that affect an estimate and why they matter. Mention any actual minimum job size or estimate fee only if applicable and confirmed. Do not invent a price range, calculate estimates or make up pricing factors.',count:1,facts:['factors','minimums','estimates','pricing']},
  before_book:{task:'Explain who the established initial call is intended for and what the visitor should prepare. Accurately describe fee or no-fee status only if confirmed. Keep the two fields clearly separated; do not create new prerequisites.',count:1,facts:['fit','call','afterCall']},
  before_appointment:{task:'Write first-appointment guidance that helps the visitor select among the actual appointment menu and arrive prepared. Include only confirmed location, arrival and preparation details; avoid creating treatment, medical or policy instructions.',count:1,facts:['appointments','preparation','location','cancellation']},
  project_fit:{task:'Describe which project types are a good match using the owner’s actual scope and fit criteria. Write a separate budget and timing note where applicable, based on established minimums and lead times. Do not decide new eligibility or pricing requirements.',count:1,facts:['projects','fit','budget','timing']},
  invhero:{task:'Introduce the Investment page with a clear headline and calm, transparent opening about the established services and investment structure. Explain what visitors will learn about scope and cost; avoid defending prices or inventing a range.',count:3,facts:['budget','pricing','projects']},
  invvalue:{task:'Explain what the customer is investing in: the real work, expertise, preparation, deliverables or experience included. Help them understand the value beyond the final deliverable without inventing outcomes, hours or qualifications.',count:3,facts:['projects','services','process','proof']},
  invpricing:{task:'Present the actual packages, collections or starting prices the owner has established. Keep each name, amount or pricing method and inclusions exact; use a single structured list, never suggested prices or packages. If the owner does not publish prices, state the confirmed quote approach only.',count:1,facts:['projects','services','budget','pricing']},
  about_prev:{task:'Write a short homepage introduction to the actual owner and the work they care about. Use a credible, personal detail and invite the visitor to learn more on the About page. Make it a teaser, not a full biography.',count:3,facts:['proof','services','projects']},
  topics:{task:'Present the established speaking topics using accurate titles and concise descriptions of their audience and content. Ask for existing topics if not supplied; do not create new signature talks or invent audience takeaways.',count:3,facts:['services','audience']},
  funfacts:{task:'Help polish personal facts the owner has chosen to share. If none are supplied, ask for a few genuine interests, quirks or experiences and wait. Write one concise sentence per fact, without inventing hobbies, family details or personality traits.',count:1,facts:[]},
  packaging:{task:'Polish the confirmed customer-facing packaging notes. Use only actual materials and presentation details; do not select packaging or make environmental claims.',count:1,facts:[]},
  about:{task:'Draft a short speaker bio and a longer bio using the actual background, relevant experience, speaking topics and audiences. Keep the same facts in both versions and ask for missing history instead of inventing accomplishments.',count:3,facts:['proof','services','audience']},
  whymakes:{task:'Explain the real materials, methods, care and product choices that distinguish these products. Do not invent ingredients, origin, sustainability claims or production methods.',count:3,facts:['services','process']},
  gallhero:{task:'Write a simple, short gallery heading that describes the work visitors will see; do not add claims about photos the owner has not provided.',count:3,facts:['services']},
  porthero:{task:'Write a concise portfolio heading that accurately describes the kind of work on display. Do not invent project types, clients or results.',count:3,facts:['projects','portfolio']},
};
// Important distinctions for sections that share an ID across website types.
const TYPE_SECTION_TASKS={
  quote:{
    hero:'Write a local-service homepage opening that makes the actual service and coverage area unmistakable. State a useful reason to choose this business in the subheadline. Use the service-area callout for confirmed cities or radius, and keep the secondary CTA a link to explore services rather than a competing conversion action.',
    abouthero:'Write a short About-page opening that introduces the business through its actual connection to the community, founder or work ethic. Use only real locations, history or years in business.',
    process:'Write exactly three chronological steps starting with the customer submitting a quote request, then the real estimate review/assessment and next step. Explain what the customer supplies and what the business does; do not add an on-site visit or response deadline unless confirmed.',
    conthero:'Write an inviting contact headline and statement for local customers with general questions. Guide estimate-ready visitors toward the quote request; mention phone or other channels only when supplied.'
  },
  consultation:{
    hero:'Write a homepage opening that makes the client’s real need and the consultant’s established area of expertise clear. The subheadline should explain what working together involves or helps address. Invite the visitor to book an initial conversation; use a social-proof line only if supported by verified information.',
    abouthero:'Write an About-page opening that makes the consultant feel relatable to the audience. Connect a real value, background detail or reason for doing this work to the prospective client’s situation.',
    process:'Write exactly three steps showing how an actual client starts and works with the consultant: the established first contact or consultation, confirmed engagement and delivery or follow-through. Do not present an outcome as guaranteed.'
  },
  booking:{
    hero:'Write a homepage opening for a customer choosing an appointment-based service. Identify the service, location if relevant, and a concrete benefit or experience. Invite them to book the right appointment; any proof line must reflect verified experience or feedback.',
    abouthero:'Write an opening headline that helps a first-time visitor feel comfortable meeting the actual service provider. Reflect their personality, approach or verified background instead of repeating the appointment menu.',
    idx_cards:'Write short descriptions for the owner’s existing appointment categories so a first-time customer knows which group of services to browse. Use established categories only; do not create new service groupings.',
    svchero:'Write a brief heading and introduction that help visitors choose among the actual bookable appointments. Distinguish any confirmed new-client or consultation requirement without inventing one.'
  },
  inquiry:{
    hero:'Write a homepage opening for the real project-based creative or event service. Name the type of work and the clients or occasions it is suited to, then use the subheadline to communicate the actual approach or experience. Invite the visitor to begin an inquiry without assuming availability.',
    abouthero:'Write a personal About-page opening grounded in the owner’s actual creative perspective and values. It should feel like an introduction to the person behind the work, not a generic studio tagline.',
    conthero:'Write a clear contact-page introduction for general, vendor or press questions only where appropriate. Point prospective project clients toward the inquiry form rather than duplicating it.'
  },
  shop:{hero:'Write an opening that identifies the actual products, who they are for, and what distinguishes them. Invite the visitor to browse the shop; do not invent products or claims.',process:'Explain how the owner really makes or sources the products, using the confirmed materials and production steps. Do not invent a manufacturing process.'},
  speaker:{hero:'Write a speaker introduction using the actual name, established topics, audience and focus. Keep the name exact, craft a clear positioning line and invite event organizers to inquire about booking.'}
};
const NO_AI_SECTIONS=new Set('photos gallphotos gallery_prev images_note creds creds_e svcarea contarea phone social social_setup contactform scheduler formfields custom_qs inqform tax shippingmethod carriers processing fulfillment privacy returns basics productlist extra_prods collections gifting discounts brand video credentials portgrid portcat1 portcat2 portcat3 portidx port_prev gall_e press team blogpage blog_teaser featprods choice isvc_names bookstalone email_mktg abandoned_cart books inquiry'.split(' '));
function reviewField(sec){return sec.fields.find(f=>f.type==='cards'&&f.subs.some(s=>s.id==='text'&&( /review|testimonial|quote/i.test(s.label)||/review|testimonial|proof/i.test(sec.name))));}
function faqField(sec){return sec.fields.find(f=>f.type==='cards'&&f.subs.some(s=>s.id==='q')&&f.subs.some(s=>s.id==='a'));}
function sectionAIPlan(sec,bpKey){
  if(NO_AI_SECTIONS.has(sec.id))return null;
  if(reviewField(sec))return {kind:'reviews',count:1};
  if(sec.id==='story')return {kind:'story',count:3};
  if(faqField(sec)&&!/^isvc[123]$/.test(sec.id))return {kind:'faq',count:1};
  if(sec.id==='trustnote')return {kind:'trustnote',count:3,facts:['estimates','minimums','response','validity']};
  if(sec.id==='after_submit')return {kind:'after_submit',count:1,facts:['response','process','estimates','afterCall','bookingTool','selection']};
  const guide=AI_SECTION_GUIDES[sec.id];
  return guide?{...guide,kind:'copy',task:TYPE_SECTION_TASKS[bpKey]?.[sec.id]||guide.task}:null;
}
function hasContent(value){
  if(Array.isArray(value))return value.some(hasContent);
  if(value&&typeof value==='object')return Object.values(value).some(hasContent);
  return value!==undefined&&value!==null&&String(value).trim()!=='';
}
function fieldSpec(f){
  const guide=f.guidance?' ('+f.guidance+')':'';
  if(f.type==='cards')return '- '+f.label+guide+': '+(f.min===f.max?'Exactly '+f.max:'Up to '+(f.max||5))+' '+(f.lbl||'item').toLowerCase()+' entries when supported. Each entry: '+f.subs.map(s=>s.label+(s.guidance?' ('+s.guidance+')':'')).join('; ')+'.';
  if(f.type==='rep')return '- '+f.label+guide+': '+(f.min===f.max?'Exactly '+f.max:'Up to '+(f.max||8))+' entries.';
  if(f.type==='sel')return '- '+f.label+': select the exact matching option only if confirmed: '+f.options.join(' | ')+'.';
  return '- '+f.label+guide+'.';
}
function sectionExisting(sec,data,fields=sec.fields){
  return fields.filter(f=>f.type!=='upnote').map(f=>{
    const value=data[sec.id]?.[f.id];
    if(!hasContent(value))return '';
    if(Array.isArray(value)){
      const entries=value.filter(hasContent).map((item,i)=>typeof item==='object'
        ?(i+1)+'. '+(f.subs||[]).filter(sub=>hasContent(item[sub.id])).map(sub=>sub.label+': '+item[sub.id]).join(' | ')
        :(i+1)+'. '+item).join('\n');
      return f.label+':\n'+entries;
    }
    return f.label+': '+String(value);
  }).filter(Boolean).join('\n\n');
}
function buildSectionPrompt(sec,profile,data,bpKey,tier,details={}){
  const plan=sectionAIPlan(sec,bpKey);
  if(!plan)return '';
  const action=primaryAction(bpKey);
  const context=`Continue in the same AI conversation where I shared my Business Learning Prompt. Use my established business facts, customer and writing voice. The website's main action is: ${action}. ${String(profile.biz||'').trim()?'Business name: '+String(profile.biz).trim()+'. ':''}Do not assume that a quote, call or appointment is free. If the learning prompt is missing from this conversation, ask me to paste it before drafting. Do not ask me to repeat information you already have.`;
  const preface=`${context}\n\nPAGE: ${sec.page.name}\nSECTION: ${sec.name}`;
  const facts=detailQuestions(bpKey).filter(q=>plan.facts?.includes(q.id)).map(q=>{
    const value=detailAnswer(details,q.id);
    return value?q.label+'\n'+value:null;
  }).filter(Boolean).join('\n\n');
  const factBlock=facts?'\n\nRELEVANT QUESTIONNAIRE NOTES (use only actual, established facts)\n'+facts:'';
  const writingFields=sec.fields.filter(f=>f.type!=='upnote'&&!/notes for victoria|\burl\b|upload|image choice/i.test(f.label));
  const specs=writingFields.map(fieldSpec).join('\n');
  const existing=sectionExisting(sec,data,writingFields);
  const draftBlock=existing?'\n\nWHAT I HAVE ENTERED IN THIS SECTION\n'+existing:'';
  if(plan.kind==='reviews'){
    const field=reviewField(sec);
    const reviewText=sectionExisting(sec,data,[field]);
    const headline=sec.fields.find(f=>f.id==='headline');
    return `${preface}

Help me refine genuine customer reviews for this section. Do not write new reviews, example testimonials, fictional customer names, or claims.

REVIEWS I HAVE ENTERED
${reviewText||'(No reviews entered yet.)'}

If no genuine reviews are supplied, ask me to paste any reviews I have permission to use; if I have none, stop and leave this section empty. For each supplied review, correct spelling and punctuation, improve readability and trim obvious repetition only where the meaning, details, tone and level of enthusiasm remain unchanged. Preserve attribution exactly as provided; never infer a name, location, service, or result.

Return each review in the same order with the original text, a lightly edited alternative under the exact field label "${field.subs.find(s=>s.id==='text')?.label||'Review text'}", the unchanged attribution fields (${field.subs.filter(s=>s.id!=='text').map(s=>s.label).join(', ')}), and a brief note on what changed. Use only reviews I supplied and respect the guide’s maximum of ${field.max||5} entries. Do not stretch a short review to meet a word count. I can keep the original or request the reviewer's approval for substantive edits before publishing.${headline?'\n\nAlso offer three neutral '+headline.label+' options'+(headline.guidance?' ('+headline.guidance+')':'')+' suitable for the real review collection. Do not claim a rating or imply more reviews than I have. I will enter the Google Business Profile URL and select photos myself.':''}`;
  }
  if(plan.kind==='story'){
    const field=sec.fields.find(f=>f.id==='story');
    return `${preface}

Help me refine my own real story into cohesive website copy. I want visitors to understand who is behind the business, what drew me to this work, how I started, and why I do it.

MY NOTES OR DRAFT
${existing||'(I have not entered a story yet.)'}

If my notes are incomplete, ask up to five thoughtful questions about my actual starting point, relevant background or turning points, what I enjoy about the work, the values behind it, and what I want customers to understand. Wait for my answers and let me skip private details. Don't invent experiences, motivations, dates, qualifications or an inspirational narrative.

Using the details I supply, write THREE complete versions under "${field?.label||'Our story'}" (${field?.guidance||'match the guide’s word count'}): one personal and warm, one straightforward and professional, and one story-led. Keep the facts identical in all three, match my voice, and recommend the one that feels most natural with a brief reason. I will paste my chosen version into the guide.`;
  }
  if(plan.kind==='faq'){
    const field=faqField(sec);
    const items=(data[sec.id]?.[field.id]||[]).filter(hasContent);
    const max=field.max||12;
    const room=Math.max(0,max-items.length);
    const focus=sec.id==='invfaq'?'investment, payment, inclusions and the confirmed project or booking process':sec.id==='svcfaq'?'appointment selection, preparation, what is included, and existing booking policies':sec.id==='idx_faq'?'choosing between services and the shared process, scope or policies':sec.id==='faqpage'?'ordering, products, shipping, care and confirmed store policies':'service scope, fit, pricing method, process and questions customers need answered before taking the next step';
    return `${preface}

Help me complete the FAQ for this page. Focus on ${focus}. Use my actual business and the questions a real prospective customer is likely to ask.

FAQS I HAVE ALREADY ENTERED
${sectionExisting(sec,data,[field])||'(No FAQs entered yet.)'}

First, retain my existing questions, and lightly edit supplied answers for clarity without changing their meaning. If an answer is incomplete, ask me for the actual missing fact. Do not replace or repeat my existing questions.

Next, suggest up to ${room} additional nonduplicative questions (the guide allows ${max} total). Prioritize the most useful questions for this page, not generic filler. Draft an answer only if supported by confirmed facts; otherwise mark it "Needs my answer" and ask about the specific missing fact without suggesting a price, rule, or business decision.

OUTPUT: Separate my refined existing FAQs from new suggestions. For each, return the exact labels Question and Answer${field.subs.find(s=>s.id==='a')?.guidance?' ('+field.subs.find(s=>s.id==='a').guidance+')':''}. I will choose relevant suggestions and use Add another in the guide. Do not make up questions just to fill the available slots.`;
  }
  if(plan.kind==='trustnote'){
    return `${preface}

Write a short reassurance note for someone hesitating to submit a quote request. Focus on a specific piece of uncertainty the business can actually resolve: what submitting means, whether an estimate has a fee, how requests are reviewed, or a confirmed response timeframe.${factBlock}${draftBlock}

First identify which reassurance facts are established. If none are confirmed, ask for the actual missing information and wait. Do not assume an estimate is free, no-obligation, instant, or guaranteed.

Give THREE genuinely different wording options, each labeled Reassurance note (15–30 words). Each should address one confirmed concern without selling the services again. Recommend the clearest version with a brief reason.`;
  }
  if(plan.kind==='after_submit'){
    return `${preface}

Document what actually happens after someone submits the form on this page. This information will tell the web designer how to build the customer's follow-up experience. Describe the real process, not an ideal workflow or promotional copy.${factBlock}${draftBlock}

Check how the request reaches me, how I review it, the actual method of contact, the realistic response time if established, and the next step. If an essential fact is missing, ask me for the actual detail and wait. Don't choose a scheduling process, response deadline, or channel for me.

Return ONE factual answer in the following fields, in this order:
${specs}

For the dropdown, reproduce the matching option exactly; use Other only if the actual process requires it. In the follow-up description, state the confirmed sequence in plain language. Do not invent a timeframe if none is established.`;
  }
  const serviceNumber=/^isvc([123])$/.exec(sec.id)?.[1];
  const selected=serviceNumber?String(data.isvc_names?.names?.[Number(serviceNumber)-1]||'').trim():'';
  const serviceBlock=serviceNumber?'\n\nSELECTED SERVICE: '+(selected||String(data[sec.id]?.name||'').trim()||'Not entered. Ask which established service belongs on this page before writing.')+'\nUse that service only. Keep other service pages distinct. If the FAQ field is present, return one accurate FAQ set, not alternative facts.':'';
  const resultInstruction=plan.count===1?'Return ONE accurate, structured draft, not alternative business facts.':`Return ${plan.count} distinct, complete wording options for this section. Keep the underlying facts, names, prices, policies and process identical; vary the phrasing or emphasis only. Include every requested writing field in each option${serviceNumber&&faqField(sec)?', except the factual FAQ set, which you should provide once after the options':''}, and recommend the clearest version in one sentence.`;
  return `${preface}

${plan.task}${factBlock}${serviceBlock}${draftBlock}

OUTPUT FOR THIS SECTION
${specs}

${resultInstruction} Use the exact field labels and stated lengths. If a required fact is missing, ask me for that specific existing detail and wait; if it is undecided, flag it instead of choosing or inventing it. I will paste the final wording into the matching fields.`;
}

function LearningStep({profile,details,bpKey,tier,bpMeta,onBack,onNext}){
  const [copied,setCopied]=useState(false);
  const prompt=buildLearningPrompt(profile,bpKey,tier,details);
  const copy=async()=>{try{await navigator.clipboard.writeText(prompt);setCopied(true);}catch{setCopied(false);}};
  return <div style={{flex:1,overflowY:'auto',background:'#FBF8F6',padding:'32px 34px 50px'}}>
    <div style={{maxWidth:820,margin:'0 auto'}}>
      <div style={{fontSize:11,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:10}}>Your AI writing setup</div>
      <h1 style={{fontSize:32,fontWeight:400,marginBottom:14}}>Teach your AI about your business first.</h1>
      <p style={{fontSize:15,lineHeight:1.75,marginBottom:14}}>Your Business Profile and Business Details become one personalized learning prompt. It gives your chosen AI the established facts about your business, services, customers, process and writing voice before you ask it to draft website content. The AI is there to help you express what you already know, not decide how your business works. Using AI is entirely optional.</p>
      <div style={{background:'#fff',border:'1px solid rgba(37,38,48,0.12)',borderRadius:20,padding:22,marginBottom:20}}>
        <div style={{fontWeight:600,marginBottom:10}}>Do this once before you write your pages</div>
        <ol style={{paddingLeft:20,lineHeight:1.85,fontSize:14}}>
          <li>Click <strong>Copy my learning prompt</strong> below.</li>
          <li>Open ChatGPT, Claude, or another AI assistant and start a <strong>new conversation</strong>.</li>
          <li>Paste the full prompt and send it. Read the AI's summary and correct anything it misunderstood. If a core business fact is missing, clarify it before asking for website copy.</li>
          <li><strong>Keep that same AI conversation open.</strong> On each page of this guide, copy the optional writing prompt for the specific section into that conversation. If you change your profile or business details, copy and send the updated learning prompt before continuing.</li>
          <li>Review the wording options where provided, check every fact, and paste the version you choose into the matching fields in this guide. If you prefer to write the copy yourself, simply continue without copying the prompt.</li>
        </ol>
        <p style={{fontSize:12,color:'#625D59',lineHeight:1.65,marginTop:12}}>Privacy tip: The prompt includes details you entered about your business. Review it before sharing with a third-party AI. Do not add confidential client information, passwords, or sensitive personal data.</p>
      </div>
      <div style={{background:'#252630',color:'#fff',borderRadius:20,padding:22,marginBottom:22}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:12}}>
          <strong style={{fontSize:14}}>Your personalized business learning prompt</strong>
          <button onClick={copy} style={{background:bpMeta.color,color:'#fff',border:0,borderRadius:9999,padding:'11px 20px',cursor:'pointer'}}>{copied?'✓ Copied':'Copy my learning prompt'}</button>
        </div>
        <div style={{whiteSpace:'pre-wrap',fontSize:12,lineHeight:1.7,color:'rgba(255,255,255,0.82)',maxHeight:330,overflowY:'auto'}}>{prompt}</div>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',gap:12}}>
        <button onClick={onBack} style={{border:'1px solid #ddd',background:'transparent',borderRadius:9999,padding:'11px 24px',cursor:'pointer'}}>← {ACTIVE_BLUEPRINTS.includes(bpKey)?'Business Details':'Business Profile'}</button>
        <button onClick={onNext} style={{border:0,background:bpMeta.color,color:'#fff',borderRadius:9999,padding:'11px 24px',cursor:'pointer'}}>Continue to The Color Studio →</button>
      </div>
    </div>
  </div>;
}

function getParam(k){try{return new URLSearchParams(window.location.search).get(k)||'';}catch{return '';}}

function buildPayload(bp,tier,profile,data,pages,design,details={}){
  const meta=BP_META[bp]||BP_META.quote;
  const payload={
    _subject:`${meta.name} (${meta.name==='Speaker Blueprint'?'One-Page':(tier==='elevate'?'Elevate':'Emerge')}) — ${profile.biz||'New Client'} Submission`,
    _format:'plain',
    '--- Design Selections ---':'',
    ...ColorStudioModule.designFields(design,profile,bp),
    '--- Business Profile ---':'',
    'Business name':profile.biz||'(not provided)',
    'Owner':profile.owner||'(not provided)',
    'Type':profile.type||'(not provided)',
    'Area':profile.area||'(not provided)',
    'Since':profile.since||'(not provided)',
    'Ideal customer':profile.ideal||'(not provided)',
    'Differentiator':profile.differentiator||'(not provided)',
    'Tone':profile.tone||'(not provided)',
    'Business email':profile.email||'(not provided)',
    'Business phone':profile.phone||'(not provided)',
    'Business address':profile.address||'(not provided)',
    'Existing website':profile.existingUrl||'(not provided)',
    'Other online presence':profile.otherLinks||'(not provided)',
    'Existing brand colors':profile.existingColors||'(not provided)',
    'Existing brand fonts':profile.existingFonts||'(not provided)',
    'Inspiration — loves':profile.inspoLove||'(not provided)',
    'Inspiration — avoid':profile.inspoAvoid||'(not provided)',
    'Termageddon':profile.termageddon||'(not provided)',
    'Anything else':profile.anythingElse||'(not provided)',
    '--- Business Details ---':'',
    ...Object.fromEntries(detailQuestions(bp).map(q=>[q.label,(detailAnswer(details,q.id)||'NOT PROVIDED / NOT CONFIRMED')])),
    '--- Content ---':'',
  };
  pages.forEach(page=>{
    page.sections.forEach(sec=>{
      sec.fields.forEach(f=>{
        if(f.type==='upnote')return;
        const k=`[${page.num} ${page.name}] ${sec.name} · ${f.label}`;
        const v=data[sec.id]?.[f.id];
        if(f.type==='rep'){const items=(v||[]).filter(Boolean);payload[k]=items.length>0?items.map((x,i)=>`${i+1}. ${x}`).join('\n'):'(not provided)';}
        else if(f.type==='cards'){const items=v||[];if(!items.length){payload[k]='(not provided)';}else{items.forEach((card,i)=>{f.subs.forEach(sub=>{payload[`${k} — ${f.lbl||'Item'} ${i+1}: ${sub.label}`]=card[sub.id]||'(not provided)';});});}}
        else if(f.type==='checks'){payload[k]=(v||[]).join(', ')||'(none selected)';}
        else{payload[k]=v||'(not provided)';}
      });
    });
  });
  return payload;
}


function useIsMobile(){
  const[mob,setMob]=useState(()=>typeof window!=='undefined'&&window.innerWidth<700);
  useEffect(()=>{
    const h=()=>setMob(window.innerWidth<700);
    window.addEventListener('resize',h);
    return()=>window.removeEventListener('resize',h);
  },[]);
  return mob;
}
function wc(t){return t?t.trim().split(/\s+/).filter(Boolean).length:0;}
function wcRange(g){const m=(g||'').match(/\d+/g);return m&&m.length>=2?[+m[0],+m[m.length-1]]:null;}

const st={
  input:{width:'100%',background:'#fff',border:'1px solid rgba(37,38,48,0.12)',borderRadius:12,padding:'11px 14px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:15,color:'#252630',outline:'none',boxSizing:'border-box'},
  xbtn:{background:'none',border:'1px solid rgba(37,38,48,0.12)',borderRadius:12,width:32,height:36,cursor:'pointer',color:'#625D59',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13},
  addbtn:{background:'none',border:'1px dashed rgba(37,38,48,0.12)',borderRadius:12,padding:'6px 14px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:12,letterSpacing:'0.04em',textTransform:'uppercase',color:'#625D59',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:5,marginTop:4},
  card:{background:'#fff',border:'1px solid rgba(37,38,48,0.12)',borderRadius:20,padding:14,marginBottom:10},
  cardHd:{fontFamily:"'Google Sans Flex', sans-serif",fontSize:11,letterSpacing:'0.04em',textTransform:'uppercase',color:'#625D59',marginBottom:9,display:'flex',justifyContent:'space-between',alignItems:'center'},
  cardLabel:{fontSize:14,fontWeight:500,color:'#252630',marginBottom:3,display:'flex',justifyContent:'space-between'},
  hint:{fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,color:'#625D59'},
  wc:{fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,color:'#625D59',marginTop:3,display:'block'},
};

const FONTS=`
@import url('https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@100..900&family=DM+Sans:wght@400;500;600&family=Manrope:wght@400;500;600&family=Newsreader:opsz,wght@6..72,300;6..72,500&family=Plus+Jakarta+Sans:wght@400;500;800&display=swap');
`;
const INTAKE_CSS=`
  :root{--bp-color:#062372;--tpc-blue:#062372;}
  body{background:#FBF8F6;color:#252630;}
  button{font-family:'Google Sans Flex',sans-serif!important;}
  .tpc-eyebrow{font-size:11px;font-weight:650;letter-spacing:.09em;text-transform:uppercase;color:#062372;margin-bottom:10px;}
  .tpc-heading{font-size:clamp(28px,4vw,38px);font-weight:500;line-height:1.15;margin:0 0 14px;}
  .tpc-intro{font-size:15px;line-height:1.75;color:#625D59;margin-bottom:20px;}
  .tpc-note{background:#F0E9E4;border-radius:20px;padding:16px 20px;font-size:13px;line-height:1.7;margin:18px 0;color:#252630;}
  .tpc-question{background:#fff;border:1px solid rgba(37,38,48,.12);border-radius:20px;padding:22px;margin:16px 0;}





  .tpc-primary{background:#062372;color:white;border:0;border-radius:999px;padding:11px 20px;font-size:13px;cursor:pointer;}
  .tpc-secondary{background:transparent;color:#252630;border:1px solid #D8D0C8;border-radius:999px;padding:11px 20px;font-size:13px;cursor:pointer;}
  .tpc-sidebar-link{display:block;background:none;border:0;padding:5px 6px;color:rgba(255,255,255,.55);font-size:11px;text-align:left;cursor:pointer;}
  .tpc-sidebar-link:hover{color:white;}

  *{box-sizing:border-box;margin:0;padding:0;font-family:'Google Sans Flex','Instrument Sans',sans-serif;}
  input,textarea,select{font-family:'Google Sans Flex','Instrument Sans',sans-serif;}
  input:focus,textarea:focus,select:focus{outline:none;border-color:var(--bp-color)!important;}
  ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-thumb{background:rgba(37,38,48,0.18);border-radius:2px;}
  .sb-s{padding:5px 12px 5px 20px;font-size:13px;color:rgba(255,255,255,0.45);cursor:pointer;display:flex;align-items:center;gap:7px;border-left:2px solid transparent;transition:all 0.15s;font-family:'Google Sans Flex',sans-serif;}
  .sb-s:hover{color:rgba(255,255,255,0.7);}
  .sb-s.on{color:#fff;border-left-color:var(--bp-color);background:rgba(255,255,255,0.08);}
  .sb-s.dn{color:rgba(255,255,255,0.28);}
  .addbtn:hover{border-color:var(--bp-color)!important;color:var(--bp-color)!important;}
  .ai-btn:hover{border-color:#062372!important;color:#062372!important;}
  .lp-btn:hover{filter:brightness(1.08);}
  .tour-next:hover{filter:brightness(1.1);}
  @keyframes tourPulse{0%{opacity:1;}50%{opacity:0.7;}100%{opacity:1;}}
  .tour-icon{animation:tourPulse 2s ease infinite;}
  .tpc-mobile-nav-bar{background:#252630;color:#fff;display:flex;align-items:center;gap:12px;padding:10px 16px;border-top:1px solid rgba(255,255,255,.10);min-height:62px;}
  .tpc-nav-trigger{background:#062372;color:#fff;border:0;border-radius:999px;padding:12px 17px;font-size:15px;font-weight:600;white-space:nowrap;min-height:44px;cursor:pointer;}
  .tpc-current-location{font-size:13px;color:rgba(255,255,255,.8);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}
  .tpc-mobile-menu{position:absolute;z-index:35;left:0;right:0;top:106px;bottom:72px;background:#252630;color:#fff;display:flex;flex-direction:column;box-shadow:0 15px 35px rgba(0,0,0,.25);}
  .tpc-menu-heading{padding:17px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.16);font-size:17px;}
  .tpc-menu-heading button{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:999px;width:44px;height:44px;font-size:18px;cursor:pointer;}
  .tpc-menu-scroll{overflow-y:auto;overscroll-behavior:contain;padding:10px 14px 30px;}
  .tpc-menu-group-label{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.65);padding:17px 10px 8px;font-weight:650;}
  .tpc-menu-link,.tpc-menu-page-btn,.tpc-menu-section{display:flex;align-items:center;width:100%;min-height:45px;text-align:left;border:0;background:transparent;color:rgba(255,255,255,.83);font-size:15px;padding:10px 12px;cursor:pointer;}
  .tpc-menu-page-btn{justify-content:space-between;border-top:1px solid rgba(255,255,255,.09);font-weight:600;}
  .tpc-menu-page-btn.current{color:#fff;background:rgba(255,255,255,.11);}
  .tpc-menu-section{padding-left:26px;gap:12px;color:rgba(255,255,255,.74);}
  .tpc-menu-section.active{background:#062372;color:#fff;font-weight:650;border-radius:10px;}
  .tpc-menu-dot{width:18px;flex-shrink:0;color:inherit;}
  .sb-s{color:rgba(255,255,255,.70);}
  .sb-s.on{color:#fff;background:rgba(6,35,114,.26);font-weight:650;}
  .sb-s.dn{color:rgba(255,255,255,.62);}
  .tpc-sidebar-link{color:rgba(255,255,255,.75);}
  @media(max-width:699px){
    html,body,#root{width:100%;max-width:100%;overflow-x:hidden;}
    .tpc-app-root{height:100dvh!important;}
    .tpc-intake-main{font-size:16px;line-height:1.55;}
    .tpc-intake-main input,.tpc-intake-main textarea,.tpc-intake-main select{font-size:16px!important;max-width:100%;min-width:0;}
    input,textarea,select{max-width:100%;font-size:16px!important;}
    .tpc-intake-main input,.tpc-intake-main select{min-height:48px;}
    .tpc-intake-main button{min-height:42px;font-size:14px!important;}
    .tpc-question{padding:16px;}

    .tpc-primary,.tpc-secondary{min-height:44px;font-size:15px;}
    .tpc-intake-footer>button{min-height:46px;flex:1;font-size:15px!important;}
  }

  :root{--tpc-cta:#062372;--tpc-cta-hover:#0D1573;--tpc-text:#252630;--tpc-background:#FBF8F6;--tpc-soft-background:#F0E9E4;--tpc-divider:#D8D0C8;--tpc-accent-gold:#D6A03B;--tpc-text-gold:#A77518;--tpc-dark-bg-text:#F1F1F1;}
  body{font-family:'Google Sans Flex',sans-serif;line-height:1.6;}
  .tpc-eyebrow{color:var(--tpc-text-gold);font-weight:500;letter-spacing:.05em;}
  .tpc-heading{letter-spacing:-.025em;}
  input,textarea,select{border-color:var(--tpc-divider)!important;color:var(--tpc-text);}
  input::placeholder,textarea::placeholder{color:#756F6B;opacity:1;}
  input:focus,textarea:focus,select:focus{border-color:var(--tpc-cta)!important;box-shadow:0 0 0 2px rgba(6,35,114,.15);}
  button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--tpc-text-gold);outline-offset:3px;}
  .tpc-primary,.tpc-secondary,.lp-btn,.tour-next,.tpc-nav-trigger,.tpc-intake-footer>button{font-size:.875rem!important;font-weight:500!important;letter-spacing:.05em;text-transform:uppercase;border-radius:9999px!important;padding:14px 28px!important;}
  .tpc-primary,.lp-btn,.tour-next{background:var(--tpc-cta)!important;color:var(--tpc-background)!important;}
  .tpc-primary:hover,.lp-btn:hover,.tour-next:hover,.tpc-intake-footer>button:last-child:hover:not(:disabled){background:var(--tpc-cta-hover)!important;filter:none;}
  .tpc-secondary{color:var(--tpc-cta);border:1px solid var(--tpc-cta);}
  .tpc-secondary:hover,.ai-btn:hover{background:var(--tpc-cta-hover)!important;color:var(--tpc-background)!important;border-color:var(--tpc-cta-hover)!important;}
  .tpc-nav-trigger{background:var(--tpc-background);color:var(--tpc-text);}
  .tpc-nav-trigger:hover{background:var(--tpc-soft-background);}
  .tpc-menu-group-label{color:var(--tpc-accent-gold);font-weight:500;}
  .sb-s,.sb-s.dn,.tpc-sidebar-link,.tpc-menu-section{color:#C5C5CD;}
  .sb-s.on,.tpc-menu-section.active{background:#393B46;color:#F1F1F1;border-left:3px solid var(--tpc-accent-gold);font-weight:600;}
  .sb-s:hover,.tpc-menu-section:hover,.tpc-menu-link:hover{color:#F1F1F1;background:rgba(255,255,255,.08);}
  .tpc-desktop-sidebar button:focus-visible,.tpc-mobile-menu button:focus-visible,.tpc-mobile-nav-bar button:focus-visible{outline-color:var(--tpc-accent-gold);}
  .tpc-intake-footer>button:first-child{border:1px solid var(--tpc-cta)!important;color:var(--tpc-cta)!important;}
  .tpc-intake-footer>button:first-child:hover:not(:disabled){background:var(--tpc-cta-hover)!important;color:var(--tpc-background)!important;}
  @media(max-width:699px){.tpc-intake-footer>button:first-child{background:var(--tpc-background)!important;color:var(--tpc-text)!important;border-color:transparent!important;}.tpc-intake-footer>button:first-child:hover:not(:disabled){background:var(--tpc-soft-background)!important;color:var(--tpc-text)!important;}.tpc-nav-trigger,.tpc-intake-footer>button{padding:14px 16px!important;font-size:12px!important;}.tpc-current-location{flex:1;}.tpc-intake-footer>button:last-child{background:var(--tpc-background)!important;color:var(--tpc-text)!important;}.tpc-intake-footer>button:last-child:hover:not(:disabled){background:var(--tpc-soft-background)!important;}}

`;

function WC({text,guidance}){
  const c=wc(text||''),r=wcRange(guidance||'');
  if(!r)return<span style={st.wc}>{c} words</span>;
  const[mn,mx]=r;
  return<span style={{...st.wc,color:c>=mn&&c<=mx?'#5B6D4A':c>mx?'#062372':'#625D59'}}>{c} / {guidance}</span>;
}

function Repeater({value=[],onChange,ph,min=1,max=5}){
  const items=value.length>0?value:Array(min).fill('');
  const upd=(i,v)=>{const n=[...items];n[i]=v;onChange(n);};
  return<div>
    {items.map((it,i)=><div key={i} style={{display:'flex',gap:8,marginBottom:8}}>
      <input style={st.input} value={it} onChange={e=>upd(i,e.target.value)} placeholder={ph}/>
      {items.length>min&&<button style={st.xbtn} onClick={()=>onChange(items.filter((_,j)=>j!==i))}>✕</button>}
    </div>)}
    {items.length<max&&<button style={st.addbtn} onClick={()=>onChange([...items,''])}>+ Add another</button>}
  </div>;
}

function Cards({value=[],onChange,subs,min=1,max=5,lbl='Item'}){
  const mk=()=>Object.fromEntries(subs.map(s=>[s.id,'']));
  const items=value.length>0?value:Array(Math.max(min,1)).fill(null).map(mk);
  const upd=(i,fid,v)=>onChange(items.map((it,j)=>j===i?{...it,[fid]:v}:it));
  return<div>
    {items.map((it,i)=><div key={i} style={st.card}>
      <div style={st.cardHd}><span>{lbl} {i+1}</span>
        {items.length>min&&<button style={{...st.xbtn,width:22,height:22,fontSize:11}} onClick={()=>onChange(items.filter((_,j)=>j!==i))}>✕</button>}
      </div>
      {subs.map(sub=><div key={sub.id} style={{marginBottom:10}}>
        <div style={st.cardLabel}><span>{sub.label}</span>{sub.guidance&&<span style={st.hint}>{sub.guidance}</span>}</div>
        {sub.multi
          ?<><textarea style={{...st.input,minHeight:68,resize:'vertical',lineHeight:1.6}} value={it[sub.id]||''} onChange={e=>upd(i,sub.id,e.target.value)} placeholder={sub.ph}/>{sub.guidance&&<WC text={it[sub.id]||''} guidance={sub.guidance}/>}</>
          :<input style={st.input} value={it[sub.id]||''} onChange={e=>upd(i,sub.id,e.target.value)} placeholder={sub.ph}/>}
      </div>)}
    </div>)}
    {items.length<max&&<button style={st.addbtn} onClick={()=>onChange([...items,mk()])}>+ Add another</button>}
  </div>;
}

function Field({f,val,onChange,driveUrl,bpColor}){
  if(f.type==='text')return<input style={st.input} value={val||''} onChange={e=>onChange(e.target.value)} placeholder={f.ph}/>;
  if(f.type==='textarea')return<><textarea style={{...st.input,minHeight:88,resize:'vertical',lineHeight:1.6}} value={val||''} onChange={e=>onChange(e.target.value)} placeholder={f.ph}/>{f.guidance&&f.guidance!=='Optional'&&<WC text={val||''} guidance={f.guidance}/>}</>;
  if(f.type==='rep')return<Repeater value={val} onChange={onChange} ph={f.ph} min={f.min||1} max={f.max||8}/>;
  if(f.type==='cards')return<Cards value={val} onChange={onChange} subs={f.subs} min={f.min||1} max={f.max||5} lbl={f.lbl||'Item'}/>;
  if(f.type==='checks')return<div>{f.options.map(o=>{const chk=(val||[]).includes(o);return<label key={o} style={{display:'flex',alignItems:'center',gap:9,marginBottom:9,fontSize:13.5,cursor:'pointer',color:'#252630'}}><input type="checkbox" checked={chk} style={{width:14,height:14,accentColor:bpColor||'#5B6D4A',cursor:'pointer',flexShrink:0}} onChange={()=>onChange(chk?(val||[]).filter(x=>x!==o):[...(val||[]),o])}/>{o}</label>})}</div>;
  if(f.type==='sel')return<select style={{...st.input,cursor:'pointer'}} value={val||''} onChange={e=>onChange(e.target.value)}><option value="">Select one</option>{f.options.map(o=><option key={o} value={o}>{o}</option>)}</select>;
  if(f.type==='upnote')return<div style={{marginBottom:12}}>
    {driveUrl?<button onClick={()=>window.open(driveUrl,'_blank','noopener,noreferrer')} style={{background:bpColor||'#5B6D4A',color:'white',border:'none',borderRadius:9999,padding:'10px 18px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13.5,fontWeight:500,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:8}}>📁 Open my project folder →</button>
    :<div style={{background:'rgba(37,38,48,0.04)',border:'1px dashed rgba(37,38,48,0.16)',borderRadius:12,padding:'12px 16px',fontSize:13,color:'#625D59',fontStyle:'italic'}}>No project folder linked yet — Victoria will add this before sending your intake link.</div>}
    <div style={{marginTop:8,fontSize:12,color:'#625D59',fontFamily:"'Google Sans Flex', sans-serif",letterSpacing:'0.04em'}}>{f.guidance}</div>
  </div>;
  return null;
}

/* ─── QUOTE BLUEPRINT ──────────────────── */
const QUOTE_EMERGE=[
  {num:'01',id:'home',name:'Home',sections:[
    {id:'hero',name:'Hero',sub:'What you do + where you serve',
      why:'The first thing a visitor reads. Clarity wins over cleverness for local service businesses.',

      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'8–14 words',ph:'e.g. Professional Lawn Care for Austin and Surrounding Areas'},
        {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'One key differentiator — response time, years in business, a guarantee, or certification.'},
        {id:'cta1',label:'Primary CTA button text',type:'text',guidance:'3–5 words',ph:'e.g. Get a Free Quote'},
        {id:'cta2',label:'Secondary CTA text',type:'text',guidance:'3–5 words',ph:'e.g. See Our Services'},
        {id:'area',label:'Service area callout',type:'text',guidance:'10–20 words',ph:'e.g. Serving Austin, Round Rock, Cedar Park, and surrounding areas'},
      ]},
    {id:'trust',name:'Trust strip',sub:'Quick credibility signals',
      why:'3–4 trust markers just below the hero. Hits credibility notes before visitors scroll further.',

      fields:[{id:'markers',label:'Trust markers',type:'rep',guidance:'3–4 markers · 5–10 words each',ph:'e.g. Serving Austin since 2012',min:3,max:4}]},
    {id:'svc_ov',name:'Services overview',sub:'What you offer',
      why:'2–3 service cards giving visitors a quick look at your menu.',

      fields:[{id:'cards',label:'Service cards',type:'cards',guidance:'2–3 services',min:2,max:3,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. Lawn Mowing',guidance:'3–6 words'},{id:'desc',label:'Description',ph:'What is included and what the result looks like.',guidance:'20–35 words',multi:true}]}]},
    {id:'why_us',name:'Why choose us',sub:'Your differentiators',
      why:'Specific, verifiable differentiators. Generic answers do not work.',

      fields:[{id:'diffs',label:'Differentiators',type:'rep',guidance:'3–4 items · 10–20 words each',ph:'e.g. Same-day quotes guaranteed — we respond within 24 hours.',min:3,max:4}]},
    {id:'photos',name:'Work samples',sub:'Photo proof',
      why:'Photos are often the single most persuasive element for local service businesses.',
      fields:[
        {id:'pnote',label:'Your project photos',type:'upnote',guidance:'4–6 photos · before/after pairs preferred · high resolution'},
        {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe the photos you uploaded.'},
      ]},
    {id:'revs',name:'Testimonials',sub:'Social proof',
      why:'Reviews mentioning a specific service, result, or location are the most credible.',
      fields:[{id:'revlist',label:'Reviews',type:'cards',guidance:'Add real reviews you have permission to share (optional)',min:1,max:10,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'Full review — prioritize ones mentioning a specific service, result, or location.',guidance:'40–100 words',multi:true},{id:'rname',label:'Reviewer first name',ph:'e.g. Mike',guidance:''},{id:'city',label:'City or neighborhood',ph:'e.g. Cedar Park',guidance:''}]}]},
    {id:'homecta',name:'Closing CTA',sub:'The final push',
      why:'Make the next step obvious and frictionless.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to get started? Your free quote takes under 2 minutes.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Get a Free Quote'},
      ]},
  ]},
  {num:'02',id:'about',name:'About',sections:[
    {id:'abouthero',name:'Hero',sub:'Community-rooted headline',
      why:'Local buyers want to hire local. Lead with your connection to the community.',

      fields:[{id:'headline',label:'Opening headline',type:'text',guidance:'6–14 words',ph:'e.g. Proudly Serving Austin Homeowners Since 2009'}]},
    {id:'story',name:'Our story',sub:'The origin',
      why:'Local buyers connect with local stories.',

      fields:[{id:'story',label:'Business origin story',type:'textarea',guidance:'120–200 words',ph:'How and why you started. What drew you to this work. What you believe about doing the job right.'}]},
    {id:'creds',name:'Credentials',sub:'Licensed, insured, certified',
      why:'Homeowners hiring a contractor need to know they are protected.',
      fields:[{id:'credlist',label:'Credentials and professional standing',type:'rep',guidance:'List each clearly',ph:'e.g. General Liability Insurance — $2M coverage',min:1,max:10}]},
    {id:'svcarea',name:'Service area',sub:'Where you work',
      why:'Critical for local SEO. Be complete.',
      fields:[{id:'area',label:'Service area',type:'textarea',guidance:'Every city, town, or zip code — or describe your radius',ph:'e.g. Austin, Round Rock, Cedar Park, Pflugerville, Georgetown, and surrounding areas within 30 miles.'}]},
    {id:'aboutcta',name:'Closing CTA',sub:'',
      why:'A visitor who has read this far trusts you enough to take the next step.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to get started? Request your free quote today.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Get a Free Quote'},
      ]},
  ]},
  {num:'03',id:'services',name:'Services',sections:[
    {id:'svchero',name:'Hero',sub:'Direct headline and intro',
      why:'Visitors land here to confirm you do the specific service they need.',
      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'4–10 words',ph:'e.g. Services Built for Every Size Job'},
        {id:'intro',label:'Intro paragraph',type:'textarea',guidance:'25–45 words',ph:'Confirm you do the work. End with a nudge toward the quote form.'},
      ]},
    {id:'svclist',name:'Services list',sub:'Each service in detail',
      why:'Visitors want to know exactly what is included before submitting a quote.',

      fields:[{id:'svcs',label:'Services',type:'cards',guidance:'2–5 services',min:2,max:5,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. Full Lawn Maintenance',guidance:'3–6 words'},{id:'scope',label:'Scope description',ph:'What is specifically included.',guidance:'40–80 words',multi:true}]}]},
    {id:'faq',name:'FAQ',sub:'Common questions answered',
      why:'FAQs handle objections before the visitor has to ask.',
      fields:[{id:'faqs',label:'FAQ items',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'e.g. Do you provide free estimates?',guidance:''},{id:'a',label:'Answer',ph:'Direct, specific answer.',guidance:'30–80 words',multi:true}]}]},
    {id:'svccta',name:'Closing CTA',sub:'',
      why:'Make the next step obvious.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Got a project in mind? Get a free quote.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Get a Free Quote'},
      ]},
  ]},
  {num:'04',id:'getquote',name:'Get a Quote',sections:[
    {id:'quotehero',name:'Hero',sub:'Low-friction headline',
      why:'Address the hesitation: "this is going to be complicated."',
      fields:[{id:'headline',label:'Headline',type:'text',guidance:'6–12 words',ph:'e.g. Get your free quote in under 2 minutes.'}]},
    {id:'process',name:'What happens next',sub:'3-step process preview',
      why:'Removes "then what?" anxiety.',

      fields:[{id:'steps',label:'Process steps',type:'cards',guidance:'Exactly 3 steps · 15–25 words each',min:3,max:3,lbl:'Step',subs:[{id:'title',label:'Step title',ph:'e.g. Fill out the form',guidance:'3–6 words'},{id:'desc',label:'Description',ph:'Your actual process and timeline.',guidance:'15–25 words',multi:true}]}]},
    {id:'formfields',name:'Quote form fields',sub:'What do you need?',
      why:'5–7 fields is the sweet spot.',
      fields:[
        {id:'checks',label:'Fields to include',type:'checks',options:['Service needed (dropdown)','Property address or zip code','Scope details','Preferred timeline','Name','Phone number','Email address','Anything else? (optional)']},
        {id:'dropdown',label:'Service dropdown options',type:'rep',guidance:'List each option',ph:'e.g. Lawn Mowing',min:1,max:10},
        {id:'pref',label:'Preferred response method',type:'sel',options:['Phone','Email','Either — up to the client']},
      ]},
    {id:'trustnote',name:'Trust reinforcement',sub:'Below the form',
      why:'A small reassurance just before Submit can be the difference.',
      fields:[{id:'note',label:'Reassurance note',type:'textarea',guidance:'15–30 words',ph:'e.g. We respond within 24 hours. Your quote is free and comes with no obligation.'}]},
    {id:'after_submit',name:'What happens after submission?',sub:'Your actual follow-up process',
      why:'Not every business uses a scheduler or booking tool. Tell Victoria how you actually follow up with people who reach out — she will build the conversion experience around your real process, not an assumption.',
      fields:[
        {id:'flow',label:'What happens after someone submits?',type:'sel',options:[
          'I reach out by email to schedule a call',
          'I call them directly by phone',
          'I set up a video call — I send my own link',
          'They book directly via my scheduling tool (see above)',
          'I review their info and follow up based on what they need — no standard format',
          'Other — I will describe below',
        ]},
        {id:'flow_detail',label:'Describe your follow-up process',type:'textarea',guidance:'30–80 words',
          ph:'e.g. I review every submission personally and reach out within 48 hours by email to set up a conversation. I don\'t use a booking tool — I send a few time options and we go from there.'},
        {id:'timeline',label:'How quickly do you typically follow up?',type:'text',guidance:'',
          ph:'e.g. Within 24 hours · Within 2 business days · Same day if submitted before noon'},
      ]},
    {id:'custom_qs',name:'Custom form questions',sub:'Questions unique to your business',
      why:'Beyond the standard fields, what specific information do you need from visitors before you can have a productive first conversation? Every business is different — this is where you make the form yours.',
      fields:[
        {id:'standard',label:'Standard fields to include',type:'checks',options:[
          'First and last name',
          'Email address',
          'Phone number',
          'Preferred contact method (phone or email)',
          'Best time to reach you',
          'How did you find me?',
          'Are you currently working with anyone else on this? (yes/no)',
        ]},
        {id:'unique',label:'Custom questions specific to your business',type:'cards',guidance:'1–5 questions · only what you genuinely need',min:1,max:5,lbl:'Question',subs:[
          {id:'q',label:'Question',ph:'e.g. What type of help are you looking for?',guidance:''},
          {id:'qtype',label:'Field type',ph:'e.g. Short text · Long text · Multiple choice · Yes/No · Dropdown',guidance:''},
          {id:'opts',label:'Answer options (if multiple choice or dropdown)',ph:'e.g. Financial assistance · Housing support · Job training · Leave blank for text fields',guidance:''},
        ]},
      ]},
  ]},
  {num:'05',id:'contact',name:'Contact',sections:[
    {id:'conthero',name:'Headline and statement',sub:'',
      why:'Phone-first secondary touchpoint for local service buyers.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. Let\'s Talk About Your Project'},
        {id:'statement',label:'Brief statement',type:'textarea',guidance:'20–40 words',ph:'Warm and direct. Nudge visitors toward the quote form.'},
      ]},
    {id:'phone',name:'Phone and hours',sub:'',
      why:'Many local buyers will call before they fill out a form.',
      fields:[
        {id:'ph',label:'Business phone number',type:'text',guidance:'',ph:'e.g. (512) 555-0123'},
        {id:'hours',label:'Business hours',type:'textarea',guidance:'',ph:'Monday – Friday: 8am – 6pm\nSaturday: 9am – 3pm\nSunday: Closed'},
      ]},
    {id:'contarea',name:'Service area',sub:'',
      why:'Confirms you serve their area.',
      fields:[{id:'area',label:'Service area (contact page)',type:'textarea',guidance:'Can match About page',ph:'Same as About page or condensed.'}]},
    {id:'social',name:'Social and business links',sub:'',
      why:'Makes it easy to find you on other platforms.',
      fields:[
        {id:'google',label:'Google Business Profile URL',type:'text',guidance:'',ph:'https://g.page/...'},
        {id:'links',label:'Social media links',type:'cards',guidance:'Active platforms only',min:1,max:5,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. Instagram',guidance:''},{id:'url',label:'URL',ph:'https://instagram.com/...',guidance:''}]},
      ]},
  ]},
];

const QUOTE_ELEVATE=[
  ...QUOTE_EMERGE.map(p=>{
    if(p.id==='home')return{...p,sections:[...p.sections,
      {id:'gall_e',name:'Work gallery [Elevate]',sub:'Expanded photo proof',tag:'elevate',
        why:'Elevate adds a dedicated gallery section — 6–8 of your best completed job photos.',
        fields:[
          {id:'pnote',label:'Gallery photos',type:'upnote',guidance:'6–8 photos · mix of job types · high resolution'},
          {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe what you uploaded.'},
        ]},
      {id:'revs_e',name:'Expanded testimonials [Elevate]',sub:'4–5 reviews',tag:'elevate',
        why:'Elevate homepage features 4–5 reviews.',
        fields:[{id:'extra',label:'1–2 additional reviews',type:'cards',guidance:'Add to your 3 Emerge reviews',min:1,max:2,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'',guidance:'40–100 words',multi:true},{id:'rname',label:'Name',ph:'',guidance:''},{id:'city',label:'City',ph:'',guidance:''}]}]},
    ]};
    if(p.id==='about')return{...p,sections:[...p.sections,
      {id:'team',name:'Meet the team [Elevate]',sub:'Optional for solo operators',tag:'elevate',
        why:'If you have a crew, a team section humanizes your business.',
        fields:[
          {id:'hasteam',label:'Do you have a team to feature?',type:'sel',options:['Yes — include team members','No — solo operator or prefer to skip']},
          {id:'members',label:'Team members',type:'cards',guidance:'1–5 people',min:1,max:5,lbl:'Team member',subs:[{id:'name',label:'Name',ph:'',guidance:''},{id:'role',label:'Role',ph:'e.g. Lead Technician',guidance:''},{id:'bio',label:'Brief bio (optional)',ph:'1–2 sentences.',guidance:'20–40 words',multi:true}]},
        ]},
    ]};
    return p;
  }),
  {num:'06',id:'svcindex',name:'Services index [Elevate]',tag:'elevate',sections:[
    {id:'idx_hero',name:'Hero',sub:'',fields:[
      {id:'headline',label:'Headline',type:'text',guidance:'8–16 words',ph:'e.g. Every Service We Offer — Find the Right Fit'},
      {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'Brief overview of your range of services.'},
    ]},
    {id:'idx_cards',name:'Services grid',sub:'Cards linking to individual pages',
      why:'Give just enough detail to help visitors choose which individual service page to explore.',
      fields:[{id:'cards',label:'Service cards',type:'cards',guidance:'One card per service',min:2,max:6,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'',guidance:''},{id:'teaser',label:'1–2 sentence teaser',ph:'Who it is for and what result it produces.',guidance:'20–35 words',multi:true}]}]},
    {id:'idx_faq',name:'General FAQ',sub:'',fields:[{id:'faqs',label:'FAQ items',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'30–60 words',multi:true}]}]},
    {id:'idx_cta',name:'Closing CTA',sub:'',fields:[
      {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Not sure which service you need? Get a free quote.'},
      {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Get a Free Quote'},
    ]},
  ]},
  {num:'07',id:'indivsvcs',name:'Individual service pages × 3 [Elevate]',tag:'elevate',sections:[
    {id:'isvc_names',name:'Services for individual pages',sub:'Your top 3 services',
      why:'Each of your top 3 services gets its own dedicated page. List which 3 here.',
      fields:[{id:'names',label:'Top 3 service names',type:'rep',guidance:'Exactly 3',ph:'e.g. Lawn Mowing',min:3,max:3}]},
    {id:'isvc1',name:'Service 1 — full detail',sub:'',fields:[
      {id:'name',label:'Service name',type:'text',guidance:'',ph:''},
      {id:'headline',label:'Page headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'whofor',label:'Who it is for',type:'textarea',guidance:'40–80 words',ph:'Specific description of the right client.'},
      {id:'scope',label:'What is included',type:'textarea',guidance:'50–100 words',ph:'Everything covered. Be specific.'},
      {id:'faq',label:'Service-specific FAQ',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'20–60 words',multi:true}]},
      {id:'cta',label:'Page CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to get started? Get a free quote today.'},
    ]},
    {id:'isvc2',name:'Service 2 — full detail',sub:'Same structure as Service 1',fields:[
      {id:'name',label:'Service name',type:'text',guidance:'',ph:''},
      {id:'headline',label:'Page headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'whofor',label:'Who it is for',type:'textarea',guidance:'40–80 words',ph:''},
      {id:'scope',label:'What is included',type:'textarea',guidance:'50–100 words',ph:''},
      {id:'cta',label:'CTA headline',type:'text',guidance:'6–12 words',ph:''},
    ]},
    {id:'isvc3',name:'Service 3 — full detail',sub:'Same structure as Service 1',fields:[
      {id:'name',label:'Service name',type:'text',guidance:'',ph:''},
      {id:'headline',label:'Page headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'whofor',label:'Who it is for',type:'textarea',guidance:'40–80 words',ph:''},
      {id:'scope',label:'What is included',type:'textarea',guidance:'50–100 words',ph:''},
      {id:'cta',label:'CTA headline',type:'text',guidance:'6–12 words',ph:''},
    ]},
  ]},
  {num:'08',id:'reviews',name:'Reviews page [Elevate]',tag:'elevate',sections:[
    {id:'revpage',name:'Reviews page',sub:'Dedicated social proof',
      why:'Consolidates all social proof in one place — powerful for hesitant buyers.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. What Our Clients Say'},
        {id:'googlebiz',label:'Google Business Profile URL',type:'text',guidance:'',ph:'https://g.page/...'},
        {id:'reviews',label:'Featured reviews',type:'cards',guidance:'Up to 5 genuine reviews, if available · varied services and locations',min:1,max:5,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'',guidance:'30–150 words',multi:true},{id:'rname',label:'Name',ph:'',guidance:''},{id:'city',label:'City',ph:'',guidance:''}]},
        {id:'pnote',label:'Gallery photos for this page',type:'upnote',guidance:'Select from the same approved gallery images; no additional images required'},
      ]},
  ]},
];

/* ─── CONSULTATION BLUEPRINT ──────────────────────────────── */
const CONSULTATION_EMERGE=[
  {num:'01',id:'home',name:'Home',sections:[
    {id:'hero',name:'Hero',sub:'Who you help and what changes',
      why:'The single most-read line on your site. It needs to land the outcome your ideal client is hoping for — not a list of what you do.',

      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'8–14 words',ph:'e.g. Clarity, momentum, and a business that finally works the way you do'},
        {id:'sub',label:'Subheadline',type:'textarea',guidance:'25–45 words',ph:'Name your ideal client, the main challenge they face, and broadly how you help.'},
        {id:'cta',label:'CTA button text',type:'text',guidance:'3–6 words',ph:'e.g. Schedule a Free Consultation'},
        {id:'proof',label:'Social proof line',type:'text',guidance:'10–20 words',ph:'e.g. Trusted by 200+ founders and small business owners.'},
      ]},
    {id:'trust',name:'Trust strip',sub:'Quick credibility signals',
      why:'3 credibility markers just below the hero — creates immediate authority.',

      fields:[{id:'markers',label:'Trust markers',type:'rep',guidance:'3 markers · 5–10 words each',ph:'e.g. 200+ clients served across 14 industries',min:3,max:3}]},
    {id:'probsol',name:'Problem and solution',sub:'The gap you fill',
      why:'Naming their problem accurately is the fastest way to build trust before asking for anything.',

      fields:[
        {id:'problem',label:'The problem — what they are dealing with',type:'textarea',guidance:'25–45 words',ph:'Describe their situation before working with you. The more specific, the more they will feel seen.'},
        {id:'solution',label:'The shift — what becomes possible',type:'textarea',guidance:'25–45 words',ph:'The outcome, the change, the after state.'},
      ]},
    {id:'svc_ov',name:'Services overview',sub:'What you offer',
      why:'2–3 service cards that create a clear picture of the different ways you help people.',

      fields:[{id:'cards',label:'Service cards',type:'cards',guidance:'2–3 services',min:2,max:3,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. 1:1 Business Coaching',guidance:'3–8 words'},{id:'desc',label:'Description',ph:'Who it is for and what it helps them achieve.',guidance:'20–40 words',multi:true}]}]},
    {id:'process',name:'Process',sub:'How it works — 3 steps',
      why:'Removes the "how does this work?" uncertainty that stops people from booking.',

      fields:[{id:'steps',label:'How it works steps',type:'cards',guidance:'Exactly 3 steps',min:3,max:3,lbl:'Step',subs:[{id:'title',label:'Step title',ph:'e.g. Start with a free discovery call',guidance:'3–6 words'},{id:'desc',label:'Description',ph:'What happens in this step.',guidance:'20–30 words',multi:true}]}]},
    {id:'proof',name:'Social proof',sub:'Testimonials',
      why:'Testimonials that speak to transformation and results are far more powerful than generic praise.',
      fields:[{id:'revlist',label:'Testimonials',type:'cards',guidance:'1–2 testimonials · 40–80 words each',min:1,max:2,lbl:'Testimonial',subs:[{id:'text',label:'Testimonial text',ph:'Choose ones that speak to results or transformation — not just "she was great."',guidance:'40–80 words',multi:true},{id:'name',label:'Client name and descriptor',ph:'e.g. Sarah M., E-commerce Founder',guidance:''}]}]},
    {id:'homecta',name:'Closing CTA',sub:'',
      why:'They have read your page. Make the next step obvious.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–14 words',ph:'e.g. Ready to find some clarity? Start with a free 20-minute call.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Schedule a Free Call'},
      ]},
  ]},
  {num:'02',id:'about',name:'About',sections:[
    {id:'abouthero',name:'Hero',sub:'Personal headline',
      why:'The About page is where people decide if they trust you enough to work with you.',

      fields:[{id:'headline',label:'Opening headline',type:'text',guidance:'6–14 words',ph:'e.g. I help overwhelmed founders find the strategy that actually moves the needle.'}]},
    {id:'whoiworkwith',name:'Who I work with',sub:'Your ideal client',
      why:'Naming your ideal client specifically tells the right person they belong here.',

      fields:[{id:'whofor',label:'Who I work with',type:'textarea',guidance:'40–70 words',ph:'Name the person, their situation, what they are dealing with, what they are ready for. The more accurate, the more qualified your inquiries will be.'}]},
    {id:'story',name:'My story',sub:'The origin',
      why:'People hire people they connect with. Your story is a credential.',

      fields:[{id:'story',label:'Your story',type:'textarea',guidance:'150–250 words',ph:'What led you to this work? What did you do before? What changed for you personally? Why do you care? Write naturally — this should sound like you.'}]},
    {id:'funfacts',name:'Fun facts or personal details',sub:'The human side',
      why:'3–5 personal details that make you feel like a real person, not a resume.',
      fields:[{id:'facts',label:'Fun facts',type:'rep',guidance:'3–5 facts · 1 sentence each',ph:'e.g. I have lived in 4 countries and built businesses in 3 of them.',min:3,max:5}]},
    {id:'aboutcta',name:'Closing CTA',sub:'',
      why:'A visitor who has read your full About page is ready.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–14 words',ph:'e.g. If this sounds like what you have been looking for, let\'s talk.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Schedule a Free Call'},
      ]},
  ]},
  {num:'03',id:'services',name:'Services',sections:[
    {id:'svchero',name:'Hero',sub:'Transformation-forward headline',
      why:'Visitors come here to understand what you offer and whether it is right for them.',
      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. Ways We Can Work Together'},
        {id:'sub',label:'Intro paragraph',type:'textarea',guidance:'25–50 words',ph:'Brief overview of your approach and an invitation to explore. End with your CTA.'},
      ]},
    {id:'svclist',name:'Services',sub:'Each service in detail',
      why:'Enough detail that visitors can self-select the right service without needing to call.',

      fields:[{id:'svcs',label:'Services',type:'cards',guidance:'2–5 services',min:2,max:5,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. 1:1 Business Coaching',guidance:'3–8 words'},{id:'whofor',label:'Who it is for',ph:'Specific description of the right client.',guidance:'20–35 words',multi:true},{id:'whats',label:'What is included',ph:'What they get and what the engagement looks like.',guidance:'30–60 words',multi:true}]}]},
    {id:'faq',name:'FAQ',sub:'',
      why:'FAQs about process, timeline, and how you work reduce friction before the first call.',

      fields:[{id:'faqs',label:'FAQ items',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'e.g. How long does a coaching engagement typically last?',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'30–80 words',multi:true}]}]},
    {id:'svccta',name:'Closing CTA',sub:'',
      why:'Visitors who have read through your services are ready to act.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–14 words',ph:'e.g. Ready to find the right fit? Start with a free discovery call.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Book a Free Call'},
      ]},
  ]},
  {num:'04',id:'bookcall',name:'Book a Call',sections:[
    {id:'bookhero',name:'Hero',sub:'Low-friction headline',
      why:'Sets the expectation before the scheduler appears. Biggest hesitation: "this will be a sales call."',
      fields:[{id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. Let\'s spend 20 minutes figuring out if we\'re a good fit.'}]},
    {id:'whattoexpect',name:'What to expect',sub:'3-step process',
      why:'Telling visitors what happens in and after the call dramatically increases show rates.',

      fields:[{id:'steps',label:'What to expect',type:'cards',guidance:'Exactly 3 steps',min:3,max:3,lbl:'Step',subs:[{id:'title',label:'Step title',ph:'e.g. Tell me about where you are',guidance:'3–6 words'},{id:'desc',label:'Description',ph:'What happens in this step.',guidance:'15–25 words',multi:true}]}]},
    {id:'scheduler',name:'Scheduling tool (if applicable)',sub:'Optional — only complete if you use a booking tool',
      why:'If you use a scheduling tool like Calendly or Acuity, Victoria will embed it here. If you follow up with clients yourself via email or phone, skip this section and describe your process in the next section.',
      fields:[
        {id:'uses_tool',label:'Do you use an online scheduling tool?',type:'sel',options:['Yes — I use a scheduling tool','No — I follow up with clients myself']},
        {id:'tool',label:'Scheduling tool name (if yes)',type:'sel',options:['Calendly','Acuity Scheduling','HoneyBook','Dubsado','Square Appointments','Other','N/A — I do not use a scheduling tool']},
        {id:'link',label:'Booking link URL (if yes)',type:'text',guidance:'',ph:'e.g. https://calendly.com/yourbusiness/discovery-call'},
        {id:'calltype',label:'Call type name (if yes)',type:'text',guidance:'',ph:'e.g. Free Discovery Call'},
        {id:'duration',label:'Duration (if yes)',type:'text',guidance:'',ph:'e.g. 20 minutes'},
      ]},
    {id:'booktrust',name:'Reassurance note',sub:'Below the form or scheduler',
      why:'A short note below your conversion action reduces hesitation right before the client commits.',
      fields:[{id:'note',label:'Reassurance note',type:'textarea',guidance:'15–30 words',ph:'e.g. This is a genuine conversation — not a sales pitch. If we\'re not a fit, I\'ll tell you.'}]},
    {id:'after_submit',name:'What happens after submission?',sub:'Your actual follow-up process',
      why:'Not every business uses a scheduler or booking tool. Tell Victoria how you actually follow up with people who reach out — she will build the conversion experience around your real process, not an assumption.',
      fields:[
        {id:'flow',label:'What happens after someone submits?',type:'sel',options:[
          'I reach out by email to schedule a call',
          'I call them directly by phone',
          'I set up a video call — I send my own link',
          'They book directly via my scheduling tool (see above)',
          'I review their info and follow up based on what they need — no standard format',
          'Other — I will describe below',
        ]},
        {id:'flow_detail',label:'Describe your follow-up process',type:'textarea',guidance:'30–80 words',
          ph:'e.g. I review every submission personally and reach out within 48 hours by email to set up a conversation. I don\'t use a booking tool — I send a few time options and we go from there.'},
        {id:'timeline',label:'How quickly do you typically follow up?',type:'text',guidance:'',
          ph:'e.g. Within 24 hours · Within 2 business days · Same day if submitted before noon'},
      ]},
    {id:'custom_qs',name:'Custom form questions',sub:'Questions unique to your business',
      why:'Beyond the standard fields, what specific information do you need from visitors before you can have a productive first conversation? Every business is different — this is where you make the form yours.',
      fields:[
        {id:'standard',label:'Standard fields to include',type:'checks',options:[
          'First and last name',
          'Email address',
          'Phone number',
          'Preferred contact method (phone or email)',
          'Best time to reach you',
          'How did you find me?',
          'Are you currently working with anyone else on this? (yes/no)',
        ]},
        {id:'unique',label:'Custom questions specific to your business',type:'cards',guidance:'1–5 questions · only what you genuinely need',min:1,max:5,lbl:'Question',subs:[
          {id:'q',label:'Question',ph:'e.g. What type of help are you looking for?',guidance:''},
          {id:'qtype',label:'Field type',ph:'e.g. Short text · Long text · Multiple choice · Yes/No · Dropdown',guidance:''},
          {id:'opts',label:'Answer options (if multiple choice or dropdown)',ph:'e.g. Financial assistance · Housing support · Job training · Leave blank for text fields',guidance:''},
        ]},
      ]},
  ]},
  {num:'05',id:'contact',name:'Contact',sections:[
    {id:'conthero',name:'Headline and statement',sub:'',
      why:'Secondary touchpoint for visitors with quick questions.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. Have a Question? Let\'s Connect.'},
        {id:'statement',label:'Brief statement',type:'textarea',guidance:'20–40 words',ph:'Warm and direct. Nudge visitors toward booking a call for deeper questions.'},
      ]},
    {id:'contactform',name:'Contact form fields',sub:'',
      why:'3–4 fields only — this is a casual touchpoint.',
      fields:[{id:'fields',label:'Include these fields',type:'checks',options:['First and last name','Email address','What brings you here? (short text)','How did you find me? (optional)','Phone number (optional)']}]},
    {id:'social',name:'Social and contact links',sub:'',
      why:'Secondary way to reach you or stay connected.',
      fields:[
        {id:'email',label:'Business email address',type:'text',guidance:'',ph:'e.g. hello@yourbusiness.com'},
        {id:'links',label:'Social media links',type:'cards',guidance:'Active platforms only',min:1,max:5,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. LinkedIn',guidance:''},{id:'url',label:'URL',ph:'https://...',guidance:''}]},
      ]},
  ]},
];

const CONSULTATION_ELEVATE=[
  ...CONSULTATION_EMERGE.map(p=>{
    if(p.id==='home')return{...p,sections:[...p.sections,
      {id:'blog_teaser',name:'Featured blog post [Elevate]',sub:'Thought leadership teaser',tag:'elevate',
        why:'Positions you as a thought leader and builds SEO passively. Blog is optional within the Elevate content feature. Up to 5 initial posts are included if the blog is selected.',
        fields:[{id:'blog_note',label:'First article topic and draft',type:'textarea',guidance:'If you chose a blog, provide up to 5 initial posts or drafts in your project folder. This field can identify the featured post.',ph:'Describe the article topic and key takeaways, or paste a draft here.'}]},
    ]};
    if(p.id==='about')return{...p,sections:[...p.sections,
      {id:'creds_e',name:'Credentials and features [Elevate]',sub:'Certifications, press, speaking',tag:'elevate',
        why:'Elevates authority beyond personal story — especially important for regulated fields like therapy or financial advising.',
        fields:[
          {id:'creds',label:'Credentials, certifications, and recognitions',type:'rep',guidance:'One per line',ph:'e.g. ICF-Certified Professional Coach (PCC)',min:1,max:15},
          {id:'logos',label:'Publication or association logos',type:'textarea',guidance:'Optional',ph:'List any publications or associations whose logos you can provide for a logo strip.'},
        ]},
    ]};
    return p;
  }),
  {num:'06',id:'svcindex',name:'Services index [Elevate]',tag:'elevate',sections:[
    {id:'idx_hero',name:'Hero',sub:'Sales-forward',fields:[
      {id:'headline',label:'Headline',type:'text',guidance:'8–16 words',ph:'e.g. Find the Service That Gets You Where You\'re Trying to Go'},
      {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'Brief overview of your offerings. End with a CTA.'},
    ]},
    {id:'idx_cards',name:'Services grid',sub:'Cards linking to individual pages',
      why:'Just enough detail to help visitors choose which individual page to explore.',
      fields:[{id:'cards',label:'Service cards',type:'cards',guidance:'One card per service',min:2,max:6,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'',guidance:''},{id:'teaser',label:'1–2 sentence teaser',ph:'Who it is for and what it helps them achieve.',guidance:'20–35 words',multi:true}]}]},
    {id:'idx_faq',name:'General FAQ',sub:'Questions across all services',fields:[{id:'faqs',label:'FAQ items',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'e.g. How do I know which service is right for me?',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'30–60 words',multi:true}]}]},
    {id:'idx_cta',name:'Closing CTA',sub:'',fields:[
      {id:'headline',label:'CTA headline',type:'text',guidance:'6–14 words',ph:'e.g. Still not sure where to start? Let\'s talk — that\'s what the discovery call is for.'},
      {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Book a Free Call'},
    ]},
  ]},
  {num:'07',id:'indivsvcs',name:'Individual service pages × 3 [Elevate]',tag:'elevate',sections:[
    {id:'isvc_names',name:'Services for individual pages',sub:'Your top 3',
      why:'Each of your top 3 services gets its own dedicated page.',
      fields:[{id:'names',label:'Top 3 service names',type:'rep',guidance:'Exactly 3',ph:'e.g. 1:1 Business Coaching',min:3,max:3}]},
    {id:'isvc1',name:'Service 1 — full detail',sub:'',fields:[
      {id:'name',label:'Service name',type:'text',guidance:'',ph:''},
      {id:'headline',label:'Page headline',type:'text',guidance:'8–16 words',ph:'e.g. The coaching program built for founders ready to grow on purpose'},
      {id:'whofor',label:'Who this is for',type:'textarea',guidance:'40–80 words',ph:'Specific description of the right client — the more specific, the better.'},
      {id:'whats',label:'What is included',type:'textarea',guidance:'50–100 words',ph:'Sessions, deliverables, access, timeline.'},
      {id:'howworks',label:'How it works',type:'cards',guidance:'3–4 steps',min:3,max:4,lbl:'Step',subs:[{id:'title',label:'Step title',ph:'e.g. Discovery call',guidance:'3–5 words'},{id:'desc',label:'Description',ph:'',guidance:'15–30 words',multi:true}]},
      {id:'faq',label:'FAQ',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'20–60 words',multi:true}]},
      {id:'cta',label:'CTA headline',type:'text',guidance:'6–14 words',ph:''},
    ]},
    {id:'isvc2',name:'Service 2 — full detail',sub:'Same structure',fields:[
      {id:'name',label:'Service name',type:'text',ph:''},{id:'headline',label:'Headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'whofor',label:'Who this is for',type:'textarea',guidance:'40–80 words',ph:''},{id:'whats',label:'What is included',type:'textarea',guidance:'50–100 words',ph:''},
      {id:'cta',label:'CTA headline',type:'text',guidance:'6–14 words',ph:''},
    ]},
    {id:'isvc3',name:'Service 3 — full detail',sub:'Same structure',fields:[
      {id:'name',label:'Service name',type:'text',ph:''},{id:'headline',label:'Headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'whofor',label:'Who this is for',type:'textarea',guidance:'40–80 words',ph:''},{id:'whats',label:'What is included',type:'textarea',guidance:'50–100 words',ph:''},
      {id:'cta',label:'CTA headline',type:'text',guidance:'6–14 words',ph:''},
    ]},
  ]},
  {num:'08',id:'blog',name:'Blog [Elevate]',tag:'elevate',sections:[
    {id:'blogpage',name:'Blog page',sub:'Thought leadership and SEO',
      why:'Builds SEO value passively and signals expertise to visitors not yet ready to book. Aim for 3 articles at launch.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'1–3 words',ph:'e.g. Insights · Resources · The Journal'},
        {id:'article1',label:'First article (ready for launch)',type:'textarea',guidance:'600–800 words recommended',ph:'Write your first post here, or paste a draft. Recommended: headline, 3–4 subheadings, 600–800 words, ends with a soft CTA to book a call.'},
      ]},
  ]},
];

/* ─── BOOKING BLUEPRINT ──────────────────────────────────── */
const BOOKING_EMERGE=[
  {num:'01',id:'home',name:'Home',sections:[
    {id:'hero',name:'Hero',sub:'Book now — make it the obvious first step',
      why:'For appointment-based businesses, the homepage hero should make booking feel fast, easy, and worth it.',

      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. Austin\'s favorite lash studio — now booking for June'},
        {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'One thing that makes your experience stand out — atmosphere, technique, results, or guarantee.'},
        {id:'cta',label:'Primary CTA button text',type:'text',guidance:'3–5 words',ph:'e.g. Book an Appointment'},
        {id:'proof',label:'Social proof line',type:'text',guidance:'10–20 words',ph:'e.g. 500+ happy clients · 4.9 stars on Google'},
      ]},
    {id:'trust',name:'Trust strip',sub:'Quick credibility signals',
      why:'3 trust markers that signal experience, quality, and reliability.',

      fields:[{id:'markers',label:'Trust markers',type:'rep',guidance:'3 markers · 5–10 words each',ph:'e.g. Certified lash artist · 5 years experience',min:3,max:3}]},
    {id:'svc_prev',name:'Services preview',sub:'What you offer — with booking CTA per card',
      why:'Each service card should have its own book button — do not make clients hunt for it.',

      fields:[{id:'cards',label:'Service cards',type:'cards',guidance:'3–5 services',min:3,max:5,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. Classic Full Set',guidance:''},{id:'desc',label:'Description',ph:'Who it\'s for and what makes it worth booking.',guidance:'20–35 words',multi:true},{id:'duration',label:'Duration',ph:'e.g. 90 min',guidance:''},{id:'price',label:'Starting price',ph:'e.g. Starting at $120',guidance:''}]}]},
    {id:'gallery_prev',name:'Gallery teaser',sub:'Photo proof of your work',
      why:'For booking businesses, seeing the work is often what tips the decision.',
      fields:[
        {id:'pnote',label:'Gallery photos',type:'upnote',guidance:'4–6 portfolio photos · your absolute best work'},
        {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe what you uploaded.'},
      ]},
    {id:'revs',name:'Testimonials',sub:'Social proof',
      why:'Reviews mentioning specific services and results build the most trust.',
      fields:[{id:'revlist',label:'Testimonials',type:'cards',guidance:'2–3 reviews · 30–80 words each',min:2,max:3,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'Prioritize reviews that mention a specific service and result.',guidance:'30–80 words',multi:true},{id:'name',label:'Client name',ph:'e.g. Ashley T.',guidance:''}]}]},
    {id:'homecta',name:'Closing CTA',sub:'',
      why:'One final, clear invitation to book.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to treat yourself? Your appointment is one click away.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Book Now'},
      ]},
  ]},
  {num:'02',id:'about',name:'About',sections:[
    {id:'abouthero',name:'Hero',sub:'Personal and welcoming',
      why:'The About page is where clients decide if they like you enough to sit in your chair.',

      fields:[{id:'headline',label:'Opening headline',type:'text',guidance:'6–14 words',ph:'e.g. Hi — I\'m Ashley. I\'ve been doing this for 7 years and I still love every appointment.'}]},
    {id:'story',name:'Your story',sub:'The origin',
      why:'Clients want to know who they are trusting with their time and appearance.',

      fields:[{id:'story',label:'Your story',type:'textarea',guidance:'120–200 words',ph:'How did you get into this field? What do you love about it? What do you believe about your craft and your clients?'}]},
    {id:'creds',name:'Credentials and training',sub:'Your qualifications',
      why:'Clients want to know you are trained, licensed, and experienced.',
      fields:[{id:'credlist',label:'Credentials, certifications, and training',type:'rep',guidance:'List each clearly',ph:'e.g. Licensed Esthetician — Texas State Board of Cosmetology',min:1,max:10}]},
    {id:'funfacts',name:'Personality and fun facts',sub:'The human side',
      why:'3–4 personal details that make you someone worth spending time with.',
      fields:[{id:'facts',label:'Fun facts or personal details',type:'rep',guidance:'3–5 items · 1 sentence each',ph:'e.g. I\'ve been obsessed with skincare since I was 15.',min:3,max:5}]},
    {id:'aboutcta',name:'Closing CTA',sub:'',
      why:'End with a clear invitation to book.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to book your first appointment? I\'d love to see you.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Book an Appointment'},
      ]},
  ]},
  {num:'03',id:'svcbook',name:'Services and Book',sections:[
    {id:'svchero',name:'Hero',sub:'Browse and book',
      why:'Visitors come here ready to choose a service and book. Be clear and direct.',
      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'4–10 words',ph:'e.g. Browse services and book online'},
        {id:'sub',label:'Brief intro',type:'textarea',guidance:'15–30 words',ph:'Short and welcoming. Can include booking policy (no deposit required, instant confirmation, etc.).'},
      ]},
    {id:'svcdetail',name:'Services with booking',sub:'Full service menu with prices and booking CTAs',
      why:'Give enough detail that clients know exactly what they are booking.',

      fields:[{id:'svcs',label:'Services',type:'cards',guidance:'All services — full detail',min:3,max:12,lbl:'Service',subs:[{id:'name',label:'Service name',ph:'e.g. Signature Facial',guidance:''},{id:'desc',label:'Description',ph:'Who it\'s for, what happens, and what the result looks like.',guidance:'40–70 words',multi:true},{id:'duration',label:'Duration',ph:'e.g. 60 minutes',guidance:''},{id:'price',label:'Price',ph:'e.g. $85 or Starting at $85',guidance:''}]}]},
    {id:'policies',name:'Policies',sub:'Cancellation, deposits, late arrival',
      why:'Booking businesses need clear policies — protects you and sets professional expectations.',
      fields:[{id:'policytext',label:'Policies',type:'textarea',guidance:'Professional but warm',ph:'e.g. Cancellation: Please give at least 24 hours notice. Late arrivals: If you are more than 15 minutes late, your appointment may need to be shortened or rescheduled.'}]},
    {id:'scheduler',name:'Booking tool',sub:'Your scheduling link',
      why:'Victoria will embed your scheduler directly on this page.',
      fields:[
        {id:'tool',label:'Booking tool name',type:'sel',options:['Vagaro','Square Appointments','Acuity Scheduling','Booksy','Calendly','GlossGenius','StyleSeat','Other']},
        {id:'link',label:'Booking link URL',type:'text',guidance:'',ph:'e.g. https://booksy.com/en-us/...'},
      ]},
    {id:'svcfaq',name:'FAQ',sub:'Common pre-booking questions',
      why:'Answer the questions that keep people from booking.',
      fields:[{id:'faqs',label:'FAQ items',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'e.g. Do I need to prepare anything before my appointment?',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'20–60 words',multi:true}]}]},
    {id:'after_submit',name:'What happens after submission?',sub:'Your actual follow-up process',
      why:'Not every business uses a scheduler or booking tool. Tell Victoria how you actually follow up with people who reach out — she will build the conversion experience around your real process.',
      fields:[
        {id:'flow',label:'What happens after someone submits?',type:'sel',options:[
          'I reach out by email to schedule a call',
          'I call them directly by phone',
          'I set up a video call — I send my own link',
          'They book directly via my scheduling tool (see above)',
          'I review their info and follow up based on what they need — no standard format',
          'Other — I will describe below',
        ]},
        {id:'flow_detail',label:'Describe your follow-up process',type:'textarea',guidance:'30–80 words',
          ph:'e.g. I review every submission personally and reach out within 48 hours by email to set up a conversation. I don\'t use a booking tool — I send a few time options and we go from there.'},
        {id:'timeline',label:'How quickly do you typically follow up?',type:'text',guidance:'',
          ph:'e.g. Within 24 hours · Within 2 business days · Same day if submitted before noon'},
      ]},
    {id:'custom_qs',name:'Custom form questions',sub:'Questions unique to your business',
      why:'Beyond the standard fields, what specific information do you need from visitors before you can have a productive first conversation? Every business is different — this is where you make the form yours.',
      fields:[
        {id:'standard',label:'Standard fields to include',type:'checks',options:[
          'First and last name',
          'Email address',
          'Phone number',
          'Preferred contact method (phone or email)',
          'Best time to reach you',
          'How did you find me?',
          'Are you currently working with anyone else on this? (yes/no)',
        ]},
        {id:'unique',label:'Custom questions specific to your business',type:'cards',guidance:'1–5 questions · only what you genuinely need',min:1,max:5,lbl:'Question',subs:[
          {id:'q',label:'Question',ph:'e.g. What type of help are you looking for?',guidance:''},
          {id:'qtype',label:'Field type',ph:'e.g. Short text · Long text · Multiple choice · Yes/No · Dropdown',guidance:''},
          {id:'opts',label:'Answer options (if multiple choice or dropdown)',ph:'e.g. Option A · Option B · Leave blank for text fields',guidance:''},
        ]},
      ]},
  ]},
  {num:'04',id:'gallery',name:'Gallery',sections:[
    {id:'gallhero',name:'Page header',sub:'Minimal — the photos do the talking',
      why:'Keep this page simple. The images are the content.',
      fields:[{id:'headline',label:'Page headline',type:'text',guidance:'2–5 words',ph:'e.g. The Work · Portfolio · Our Work'}]},
    {id:'gallphotos',name:'Gallery photos',sub:'Your portfolio',
      why:'For booking businesses, the gallery is where the decision happens.',
      fields:[
        {id:'pnote',label:'Portfolio photos',type:'upnote',guidance:'Up to 20 gallery images for the initial website · consistent editing · varied service types'},
        {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe what you uploaded, any organization preferences, or photos to highlight.'},
      ]},
  ]},
  {num:'05',id:'contact',name:'Contact',sections:[
    {id:'conthero',name:'Headline and statement',sub:'',
      why:'Secondary touchpoint for quick questions. Direct clients to your booking page for appointments.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. Have a Question? Say Hello.'},
        {id:'statement',label:'Brief statement',type:'textarea',guidance:'15–30 words',ph:'Short and warm. Include: "The fastest way to book is online" to keep booking traffic on the booking page.'},
      ]},
    {id:'contactform',name:'Contact form',sub:'',
      why:'Keep this short — 3–4 fields. This is for quick questions only.',
      fields:[{id:'fields',label:'Include these fields',type:'checks',options:['Name','Email address','Message / question','Phone number (optional)']}]},
    {id:'social',name:'Social and contact links',sub:'',
      why:'Instagram especially — booking businesses often have strong visual communities there.',
      fields:[
        {id:'email',label:'Business email address',type:'text',guidance:'',ph:'e.g. hello@yourstudio.com'},
        {id:'links',label:'Social media links',type:'cards',guidance:'Active platforms only',min:1,max:5,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. Instagram',guidance:''},{id:'url',label:'URL',ph:'',guidance:''}]},
      ]},
  ]},
];

const BOOKING_ELEVATE=[
  ...BOOKING_EMERGE.map(p=>{
    if(p.id==='home')return{...p,sections:[...p.sections,
      {id:'gall_e',name:'Gallery teaser — expanded [Elevate]',sub:'6 photos on homepage',tag:'elevate',
        why:'Elevate homepage features 6 gallery photos instead of 4.',
        fields:[
          {id:'pnote',label:'Additional gallery photos',type:'upnote',guidance:'6 total on homepage — provide 2 additional to the 4 from Emerge'},
          {id:'notes',label:'Which photos to use',type:'textarea',guidance:'Optional',ph:''},
        ]},
      {id:'revs_e',name:'Expanded testimonials [Elevate]',sub:'4–5 reviews',tag:'elevate',
        why:'Add 1–2 more reviews to what you provided for Emerge.',
        fields:[{id:'extra',label:'1–2 additional reviews',type:'cards',guidance:'',min:1,max:2,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'',guidance:'30–80 words',multi:true},{id:'name',label:'Client name',ph:'',guidance:''}]}]},
    ]};
    return p;
  }),
  {num:'06',id:'svcindex',name:'Services index [Elevate]',tag:'elevate',sections:[
    {id:'idx_hero',name:'Hero',sub:'Browse and book',fields:[
      {id:'headline',label:'Headline',type:'text',guidance:'4–10 words',ph:'e.g. Browse All Services — Find Your Appointment'},
      {id:'sub',label:'Brief intro',type:'textarea',guidance:'15–30 words',ph:'Short, direct. CTA above the fold for visitors who already know what they want.'},
    ]},
    {id:'idx_cards',name:'Service categories grid',sub:'Visual, scannable',
      why:'Visual and scannable — booking clients make fast decisions based on imagery and price.',
      fields:[{id:'cards',label:'Service category cards',type:'cards',guidance:'One card per category',min:2,max:8,lbl:'Category',subs:[{id:'name',label:'Category name',ph:'e.g. Lash Services',guidance:''},{id:'teaser',label:'Brief description',ph:'Who these services are for.',guidance:'10–20 words',multi:true}]}]},
    {id:'idx_policies',name:'Policies — brief',sub:'',fields:[{id:'policytext',label:'Brief policies reminder',type:'textarea',guidance:'1–2 sentences',ph:'e.g. 24-hour cancellation policy · Deposits required for new clients.'}]},
    {id:'idx_cta',name:'Closing CTA',sub:'',fields:[
      {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to book? Your appointment is online — anytime.'},
      {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Book Now'},
    ]},
  ]},
  {num:'07',id:'indivsvcs',name:'Individual service pages × 3 [Elevate]',tag:'elevate',sections:[
    {id:'isvc_names',name:'Services for individual pages',sub:'Your top 3',
      fields:[{id:'names',label:'Top 3 service names',type:'rep',guidance:'Exactly 3',ph:'',min:3,max:3}]},
    {id:'isvc1',name:'Service 1 — full detail',sub:'',fields:[
      {id:'name',label:'Service name',type:'text',ph:''},{id:'headline',label:'Page headline',type:'text',guidance:'8–16 words',ph:''},
      {id:'desc',label:'Full service description',type:'textarea',guidance:'80–150 words',ph:'Who it is for, what happens, preparation instructions, what the result looks like.'},
      {id:'duration',label:'Duration',type:'text',ph:''},{id:'price',label:'Price',type:'text',ph:''},
      {id:'faq',label:'Service-specific FAQ',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'20–60 words',multi:true}]},
      {id:'cta',label:'Booking CTA text',type:'text',guidance:'3–5 words',ph:'e.g. Book This Service'},
    ]},
    {id:'isvc2',name:'Service 2 — full detail',sub:'Same structure',fields:[
      {id:'name',label:'Service name',type:'text',ph:''},{id:'headline',label:'Page headline',type:'text',ph:''},
      {id:'desc',label:'Full description',type:'textarea',guidance:'80–150 words',ph:''},
      {id:'duration',label:'Duration',type:'text',ph:''},{id:'price',label:'Price',type:'text',ph:''},
      {id:'cta',label:'Booking CTA text',type:'text',ph:'e.g. Book This Service'},
    ]},
    {id:'isvc3',name:'Service 3 — full detail',sub:'Same structure',fields:[
      {id:'name',label:'Service name',type:'text',ph:''},{id:'headline',label:'Page headline',type:'text',ph:''},
      {id:'desc',label:'Full description',type:'textarea',guidance:'80–150 words',ph:''},
      {id:'duration',label:'Duration',type:'text',ph:''},{id:'price',label:'Price',type:'text',ph:''},
      {id:'cta',label:'Booking CTA text',type:'text',ph:'e.g. Book This Service'},
    ]},
  ]},
  {num:'08',id:'booknow',name:'Book Now [Elevate]',tag:'elevate',sections:[
    {id:'bookstalone',name:'Standalone booking page',sub:'Dedicated conversion page',
      why:'In Elevate, the booking experience gets its own standalone page — less distraction, higher conversion.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–10 words',ph:'e.g. Book your appointment online — it takes under 2 minutes.'},
        {id:'tool',label:'Booking tool',type:'sel',options:['Vagaro','Square Appointments','Acuity Scheduling','Booksy','Calendly','GlossGenius','StyleSeat','Other']},
        {id:'link',label:'Booking link URL',type:'text',ph:''},
        {id:'note',label:'Reassurance note',type:'textarea',guidance:'15–30 words',ph:'e.g. Instant confirmation. Cancel or reschedule anytime with 24 hours notice.'},
      ]},
  ]},
];

/* ─── INQUIRY BLUEPRINT ──────────────────────────────────── */
const INQUIRY_EMERGE=[
  {num:'01',id:'home',name:'Home',sections:[
    {id:'hero',name:'Hero',sub:'Emotional headline + hero image',
      why:'The hero IMAGE is chosen first — the headline responds to the feeling the image creates. Copy does not sell here. It creates atmosphere.',

      fields:[
        {id:'heroimage',label:'Hero image choice',type:'upnote',guidance:'1 image · your single strongest portfolio piece · full-resolution · the most important content decision on your site'},
        {id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. The moments that matter most — captured the way you\'ll want to remember them.'},
        {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'1–2 sentences. Who you serve and what you create for them. Save origin story for About.'},
        {id:'cta',label:'CTA button text',type:'text',guidance:'3–6 words',ph:'e.g. Start Your Inquiry · Work With Me'},
      ]},
    {id:'port_prev',name:'Portfolio teaser',sub:'6–8 curated images',
      why:'After the hero, the portfolio teaser is the second emotional wave — creates the urge to see more.',
      fields:[
        {id:'pnote',label:'Portfolio teaser images',type:'upnote',guidance:'6–8 images · your most emotionally resonant work · diverse moments and light'},
        {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe what you uploaded or which images to prioritize.'},
      ]},
    {id:'about_prev',name:'About teaser',sub:'Brief intro and photo',
      why:'A short introduction on the homepage gives visitors a glimpse of the person behind the work.',

      fields:[
        {id:'teaser',label:'About teaser text',type:'textarea',guidance:'40–70 words',ph:'Brief intro — who you are, where you are based, and what drives your work.'},
        {id:'photo',label:'Your photo',type:'upnote',guidance:'1 warm, approachable photo of you · not a formal headshot'},
      ]},
    {id:'proof',name:'Testimonials',sub:'1–2 story-driven reviews',
      why:'Testimonials that speak to the experience and emotional outcome are the most powerful.',
      fields:[{id:'revlist',label:'Testimonials',type:'cards',guidance:'1–2 reviews · 60–120 words · emotionally resonant',min:1,max:2,lbl:'Testimonial',subs:[{id:'text',label:'Testimonial text',ph:'Choose reviews that speak to the experience, the emotion, or specific value — not just "she was great." The best inquiry testimonials make the reader feel something.',guidance:'60–120 words',multi:true},{id:'name',label:'Client name and event/session type',ph:'e.g. Jamie + Marcus · Wedding, September 2024',guidance:''}]}]},
    {id:'homecta',name:'Closing CTA',sub:'Soft and inviting',
      why:'End with an open door, not a hard sell.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–16 words',ph:'e.g. If you\'ve been looking for someone who cares as much as you do — I\'d love to hear from you.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Start Your Inquiry'},
      ]},
  ]},
  {num:'02',id:'about',name:'About',sections:[
    {id:'abouthero',name:'Hero',sub:'Personal, location-specific headline',
      why:'The About page is where the client decides if they trust you with one of the most important moments of their lives.',

      fields:[{id:'headline',label:'Opening headline',type:'text',guidance:'6–14 words',ph:'e.g. I\'m Naomi — a Portland-based photographer who lives for the unguarded moments.'}]},
    {id:'approach',name:'Approach and philosophy',sub:'How you work and what you believe',
      why:'For creative inquiry businesses, your philosophy is part of what people are buying.',

      fields:[{id:'approach',label:'Your approach and philosophy',type:'textarea',guidance:'60–100 words',ph:'What do you believe about your work? What do you prioritize that others do not? What is the experience of working with you like?'}]},
    {id:'story',name:'Your story',sub:'The origin — give it the length it deserves',
      why:'The Inquiry Blueprint About page has the most room for personal story of all four Blueprints. Use it.',

      fields:[{id:'story',label:'Your story',type:'textarea',guidance:'280–400 words · give it the full length it deserves',ph:'What drew you to this work? What did you do before? Was there a turning point? What do you believe about your craft? Who are you outside of work? Write as if you are talking to someone you already like.'}]},
    {id:'workingwme',name:'What to expect working with me',sub:'The experience',
      why:'Removes unknowns — especially important for high-stakes occasions.',
      fields:[{id:'experience',label:'The experience of working with you',type:'textarea',guidance:'60–100 words',ph:'What does a typical engagement look like from first contact through delivery? How do you communicate? What do you take off their plate?'}]},
    {id:'funfacts',name:'Fun facts and personal details',sub:'The human side',
      why:'3–5 personal details that make you someone worth trusting with a significant moment.',
      fields:[{id:'facts',label:'Fun facts',type:'rep',guidance:'3–5 items · 1 sentence each',ph:'e.g. I once photographed a wedding in a rainstorm and it produced some of my favorite images.',min:3,max:5}]},
    {id:'aboutcta',name:'Closing CTA',sub:'',
      why:'End with a warm invitation.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'8–16 words',ph:'e.g. If this feels like the right fit, I\'d love to hear about what you are planning.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Start Your Inquiry'},
      ]},
  ]},
  {num:'03',id:'portfolio',name:'Portfolio',sections:[
    {id:'porthero',name:'Page header',sub:'Minimal — let the work lead',
      why:'Any copy here competes with the images. Page headline and nothing else.',
      fields:[{id:'headline',label:'Page headline',type:'text',guidance:'2–4 words',ph:'e.g. The Work · Portfolio · The Gallery'}]},
    {id:'portgrid',name:'Portfolio grid',sub:'30–50+ images · curated and consistent',
      why:'Volume of strong, cohesive work is more compelling than a small curated selection. Consistent editing matters most.',
      fields:[
        {id:'pnote',label:'Portfolio images',type:'upnote',guidance:'30–50+ images · consistent editing throughout · emotional variety — different moments, not just different locations'},
        {id:'notes',label:'Notes for Victoria',type:'textarea',guidance:'Optional — editing style, organization notes, images to prioritize',ph:'e.g. "All images edited with my signature warm preset. Please feature the ceremony series from the Hendricks wedding prominently."'},
      ]},
    {id:'portcta',name:'Portfolio CTA',sub:'After the images',
      why:'After time immersed in your portfolio, a visitor is at an emotional peak. The CTA arrives at exactly the right moment.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'8–16 words',ph:'e.g. If this is the kind of work you\'ve been looking for, I\'d love to hear from you.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Start Your Inquiry'},
      ]},
  ]},
  {num:'04',id:'inquire',name:'Inquire',sections:[
    {id:'inquirehero',name:'Hero',sub:'Warm, personal, makes reaching out feel easy',
      why:'One job: make the act of reaching out feel like the start of something good, not a form to fill out.',

      fields:[{id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. Tell me about your day — I\'d love to hear what you\'re planning.'}]},
    {id:'inqprocess',name:'What happens next',sub:'3-step process preview',
      why:'Removes "then what?" anxiety at the highest-stakes moment on the site.',

      fields:[{id:'steps',label:'Process steps',type:'cards',guidance:'Exactly 3 steps',min:3,max:3,lbl:'Step',subs:[{id:'title',label:'Step title',ph:'e.g. Tell me about your event',guidance:'3–6 words'},{id:'desc',label:'Description',ph:'What happens and when.',guidance:'15–25 words',multi:true}]}]},
    {id:'inqform',name:'Inquiry form fields',sub:'What do you need to evaluate the inquiry?',
      why:'Collect enough to have a real first conversation — not so much that it becomes a barrier.',
      fields:[{id:'checks',label:'Fields to include',type:'checks',options:['First and last name','Email address','Phone number (optional)','Event type','Event date','Event location / venue','How did you find me?','Tell me about your event (open text)','What matters most to you about your photography or experience?','Budget range (optional)']}]},
    {id:'inqnote',name:'Reassurance note',sub:'Below the submit button',
      why:'A warm, human note here dramatically increases follow-through.',
      fields:[{id:'note',label:'Reassurance note',type:'textarea',guidance:'20–40 words',ph:'e.g. I read every inquiry personally and respond within 48 hours. Whether or not we\'re a fit, I\'ll always write back.'}]},
    {id:'after_submit',name:'What happens after submission?',sub:'Your actual follow-up process',
      why:'Not every business uses a scheduler or booking tool. Tell Victoria how you actually follow up with people who reach out — she will build the conversion experience around your real process.',
      fields:[
        {id:'flow',label:'What happens after someone submits?',type:'sel',options:[
          'I reach out by email to schedule a call',
          'I call them directly by phone',
          'I set up a video call — I send my own link',
          'They book directly via my scheduling tool (see above)',
          'I review their info and follow up based on what they need — no standard format',
          'Other — I will describe below',
        ]},
        {id:'flow_detail',label:'Describe your follow-up process',type:'textarea',guidance:'30–80 words',
          ph:'e.g. I review every submission personally and reach out within 48 hours by email to set up a conversation. I don\'t use a booking tool — I send a few time options and we go from there.'},
        {id:'timeline',label:'How quickly do you typically follow up?',type:'text',guidance:'',
          ph:'e.g. Within 24 hours · Within 2 business days · Same day if submitted before noon'},
      ]},
    {id:'custom_qs',name:'Custom form questions',sub:'Questions unique to your business',
      why:'Beyond the standard fields, what specific information do you need from visitors before you can have a productive first conversation? Every business is different — this is where you make the form yours.',
      fields:[
        {id:'standard',label:'Standard fields to include',type:'checks',options:[
          'First and last name',
          'Email address',
          'Phone number',
          'Preferred contact method (phone or email)',
          'Best time to reach you',
          'How did you find me?',
          'Are you currently working with anyone else on this? (yes/no)',
        ]},
        {id:'unique',label:'Custom questions specific to your business',type:'cards',guidance:'1–5 questions · only what you genuinely need',min:1,max:5,lbl:'Question',subs:[
          {id:'q',label:'Question',ph:'e.g. What type of help are you looking for?',guidance:''},
          {id:'qtype',label:'Field type',ph:'e.g. Short text · Long text · Multiple choice · Yes/No · Dropdown',guidance:''},
          {id:'opts',label:'Answer options (if multiple choice or dropdown)',ph:'e.g. Option A · Option B · Leave blank for text fields',guidance:''},
        ]},
      ]},
  ]},
  {num:'05',id:'contact',name:'Contact',sections:[
    {id:'conthero',name:'Headline and statement',sub:'',
      why:'Secondary touchpoint — most clients should go through the Inquire page.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. Have a Quick Question? Let\'s Connect.'},
        {id:'statement',label:'Brief statement',type:'textarea',guidance:'20–40 words',ph:'Short and warm. Redirect booking inquiries to the Inquire page. This form is for quick questions, vendor inquiries, or press.'},
      ]},
    {id:'social',name:'Social and contact links',sub:'',
      why:'Instagram is the primary discovery platform for most inquiry businesses.',
      fields:[
        {id:'email',label:'Business email address',type:'text',guidance:'For press and vendor inquiries',ph:'e.g. hello@yourstudio.com'},
        {id:'links',label:'Social media links',type:'cards',guidance:'Instagram is priority · Pinterest if active',min:1,max:4,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. Instagram',guidance:''},{id:'url',label:'URL',ph:'https://instagram.com/...',guidance:''}]},
      ]},
  ]},
];

const INQUIRY_ELEVATE=[
  ...INQUIRY_EMERGE.map(p=>{
    if(p.id==='home')return{...p,sections:[...p.sections,
      {id:'revs_e',name:'Expanded testimonials [Elevate]',sub:'3–4 reviews including one about investment value',tag:'elevate',
        why:'Include at least one testimonial that speaks to the investment being worth it — primes visitors for the Investment page.',
        fields:[{id:'extra',label:'1–2 additional testimonials',type:'cards',guidance:'Include one that addresses investment value',min:1,max:2,lbl:'Testimonial',subs:[{id:'text',label:'Testimonial text',ph:'Prioritize a review like: "I know it was a stretch for our budget but I would do it again a hundred times."',guidance:'60–150 words',multi:true},{id:'name',label:'Client name and event',ph:'',guidance:''}]}]},
      {id:'press',name:'Press and features strip [Elevate]',sub:'Publication logos or credits',tag:'elevate',
        why:'For Elevate clients targeting higher-budget inquiries, being seen in recognized publications is a powerful signal.',
        fields:[
          {id:'haspres',label:'Do you have press features or publication credits?',type:'sel',options:['Yes — I have features to include','No — I will skip this section']},
          {id:'preslist',label:'Publications, styled shoots, awards, or recognitions',type:'rep',guidance:'Provide logo files in your Drive folder',ph:'e.g. Featured in Magnolia Rouge Magazine · Spring 2024',min:1,max:10},
        ]},
    ]};
    return p;
  }),
  {num:'06',id:'portindex',name:'Portfolio index [Elevate]',tag:'elevate',sections:[
    {id:'portidx',name:'Portfolio index page',sub:'3 category covers',
      why:'In Elevate, the single portfolio page becomes an index plus three category galleries.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'2–4 words',ph:'e.g. The Work'},
        {id:'intro',label:'One-liner intro',type:'text',guidance:'10–20 words',ph:'e.g. Explore by category — or start your inquiry anytime.'},
        {id:'cats',label:'Portfolio categories',type:'cards',guidance:'Exactly 3 categories',min:3,max:3,lbl:'Category',subs:[{id:'name',label:'Category name',ph:'e.g. Weddings · Portraits · Commercial',guidance:'1–2 words'},{id:'coverNote',label:'Cover image description',ph:'Which image to use as the cover for this category.',guidance:''}]},
      ]},
  ]},
  {num:'07',id:'portcats',name:'Portfolio category pages × 3 [Elevate]',tag:'elevate',sections:[
    {id:'portcat1',name:'Category 1 — gallery',sub:'Images + brief headline',fields:[
      {id:'name',label:'Category name',type:'text',ph:'e.g. Weddings'},
      {id:'headline',label:'Category page headline',type:'text',guidance:'4–12 words',ph:'e.g. Love stories, documented honestly.'},
      {id:'pnote',label:'Category images',type:'upnote',guidance:'Select from a total of up to 20 gallery images across all categories · consistent editing'},
      {id:'review',label:'Category-specific testimonial',type:'textarea',guidance:'60–120 words · from a client in this category',ph:'One review specific to this type of work.'},
    ]},
    {id:'portcat2',name:'Category 2 — gallery',sub:'Same structure',fields:[
      {id:'name',label:'Category name',type:'text',ph:''},{id:'headline',label:'Category headline',type:'text',guidance:'4–12 words',ph:''},
      {id:'pnote',label:'Category images',type:'upnote',guidance:'Select from a total of up to 20 gallery images across all categories'},{id:'review',label:'Category testimonial',type:'textarea',guidance:'60–120 words',ph:''},
    ]},
    {id:'portcat3',name:'Category 3 — gallery',sub:'Same structure',fields:[
      {id:'name',label:'Category name',type:'text',ph:''},{id:'headline',label:'Category headline',type:'text',guidance:'4–12 words',ph:''},
      {id:'pnote',label:'Category images',type:'upnote',guidance:'Select from a total of up to 20 gallery images across all categories'},{id:'review',label:'Category testimonial',type:'textarea',guidance:'60–120 words',ph:''},
    ]},
  ]},
  {num:'08',id:'investment',name:'Investment [Elevate — unique to Inquiry Blueprint]',tag:'elevate',sections:[
    {id:'invhero',name:'Hero',sub:'Transparent, confident, warm',
      why:'Unique to the Inquiry Blueprint. A visitor who reads this page is pre-qualifying themselves — they want to know if they can afford you.',

      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'6–14 words',ph:'e.g. An honest conversation about investment'},
        {id:'intro',label:'Opening copy',type:'textarea',guidance:'50–80 words',ph:'Frame the Investment page confidently. This is not where you apologize for your pricing — it is where you make the case for it.'},
      ]},
    {id:'invvalue',name:'The value of the investment',sub:'What they are really paying for',
      why:'Help clients understand what is behind the price — not just deliverables, but experience, expertise, and intangibles.',

      fields:[{id:'value',label:'What they are investing in',type:'textarea',guidance:'60–90 words',ph:'Everything that goes into the work that clients might not see — training, equipment, editing time, process, the experience itself. Make the price feel earned.'}]},
    {id:'invpricing',name:'Package overview',sub:'Starting prices or ranges',
      why:'"Wedding collections starting at $X" tells the right client they are in the right place.',
      fields:[{id:'packages',label:'Packages or starting prices',type:'cards',guidance:'1–6 packages',min:1,max:6,lbl:'Package',subs:[{id:'name',label:'Package or collection name',ph:'e.g. Elopement Collection',guidance:''},{id:'price',label:'Starting price or range',ph:'e.g. Starting at $2,800',guidance:''},{id:'includes',label:'What is included',ph:'e.g. 4 hours, 400+ edited images, online gallery',guidance:'20–50 words',multi:true}]}]},
    {id:'invfaq',name:'Investment FAQ',sub:'Booking, payment, deposit questions',
      why:'Answering these here makes the inquiry conversation more productive.',

      fields:[{id:'faqs',label:'Investment FAQ',type:'cards',guidance:'Up to 12 questions (add only what is useful)',min:1,max:12,lbl:'Question',subs:[{id:'q',label:'Question',ph:'e.g. Do you offer payment plans?',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'30–80 words',multi:true}]}]},
    {id:'invcta',name:'Investment page CTA',sub:'Warm closing',
      why:'A visitor who has read the entire Investment page and is still here is a pre-qualified lead.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'8–16 words',ph:'e.g. If this feels like the right investment for your day, I\'d love to hear from you.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–6 words',ph:'Start Your Inquiry'},
      ]},
  ]},
];

/* ─── SHOP BLUEPRINT ─────────────────────────────────────── */
const SHOP_EMERGE=[
  {num:'01',id:'home',name:'Home',sections:[
    {id:'hero',name:'Hero',sub:'Brand story + featured products',
      why:'The homepage hero leads with brand vibe and shows products immediately. Visitor needs to feel the brand and see what you sell in one scroll.',

      fields:[
        {id:'headline',label:'Headline',type:'text',guidance:'6–14 words',ph:'e.g. Small-batch skincare made with ingredients you can actually pronounce'},
        {id:'sub',label:'Subheadline',type:'textarea',guidance:'20–40 words',ph:'Brand story in two sentences — who makes it, why, and what makes it different.'},
        {id:'cta',label:'Primary CTA button text',type:'text',guidance:'3–5 words',ph:'e.g. Shop Now · Browse the Collection'},
      ]},
    {id:'featprods',name:'Featured products',sub:'4–6 hero products on homepage',
      why:'Showcasing your best-selling or signature products immediately drives the highest conversion.',
      fields:[{id:'prods',label:'Products to feature on homepage',type:'cards',guidance:'4–6 products · your bestsellers or signature items',min:4,max:6,lbl:'Product',subs:[{id:'name',label:'Product name',ph:'e.g. Lavender Honey Face Serum',guidance:''},{id:'tagline',label:'One-line description',ph:'e.g. Deeply hydrating · for dry and sensitive skin',guidance:'10–20 words'},{id:'price',label:'Price',ph:'e.g. $38',guidance:''}]}]},
    {id:'brandstory',name:'Brand story teaser',sub:'Brief origin + CTA to About',
      why:'2–3 sentences that build trust and connection before the visitor reaches the About page.',

      fields:[{id:'story',label:'Brand story teaser',type:'textarea',guidance:'50–80 words',ph:'How did the brand start? What problem does it solve? Who makes it? What makes it different?'}]},
    {id:'proof',name:'Testimonials and reviews',sub:'2–3 product reviews',
      why:'Product reviews are among the most powerful conversion tools in e-commerce.',
      fields:[{id:'revlist',label:'Product reviews',type:'cards',guidance:'2–3 reviews · 30–80 words · mention specific products if possible',min:2,max:3,lbl:'Review',subs:[{id:'text',label:'Review text',ph:'Best if it mentions a specific product and result.',guidance:'30–80 words',multi:true},{id:'name',label:'Customer name',ph:'e.g. Danielle M.',guidance:''},{id:'product',label:'Product purchased',ph:'e.g. Lavender Honey Face Serum',guidance:''}]}]},
    {id:'homecta',name:'Shop CTA',sub:'Drive to the full catalog',
      why:'End with a clear invitation to browse the full collection.',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–14 words',ph:'e.g. Ready to find your new favorite? Browse the full collection.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Shop All Products'},
      ]},
  ]},
  {num:'02',id:'storesetup',name:'Store Setup',sections:[
    {id:'basics',name:'Store basics',sub:'The essentials for your Squarespace store configuration',
      why:'These details configure how your store operates — currency, timezone, checkout, and tax are all set during the build.',
      fields:[
        {id:'tagline',label:'Store tagline or short description',type:'textarea',guidance:'1–2 sentences — used in browser tabs and search previews',ph:'e.g. Small-batch soy candles, poured by hand in Nashville.'},
        {id:'email',label:'Customer-facing contact email',type:'text',guidance:'Visible to customers',ph:'e.g. hello@yourshop.com'},
        {id:'support_email',label:'Customer support email (if different)',type:'text',guidance:'Optional',ph:'e.g. support@yourshop.com'},
        {id:'currency',label:'Currency',type:'text',guidance:'',ph:'e.g. USD'},
        {id:'timezone',label:'Store timezone',type:'text',guidance:'',ph:'e.g. Central Time (CT)'},
        {id:'checkout',label:'Checkout type',type:'sel',options:['Guest checkout (recommended — reduces friction)','Account required','Both options available']},
      ]},
    {id:'tax',name:'Sales tax',sub:'',
      why:'Squarespace can calculate tax automatically by state. You need to tell Victoria which states you have sales tax nexus in.',
      fields:[
        {id:'collect_tax',label:'Will you collect sales tax?',type:'sel',options:['Yes','No','Not sure — I need guidance']},
        {id:'tax_states',label:'If yes — which states or regions?',type:'textarea',guidance:'List all states where you have sales tax nexus',ph:'e.g. Tennessee, California, New York'},
      ]},
    {id:'social_setup',name:'Social media accounts',sub:'For store footer and connection',
      why:'List only platforms you actively post to — dormant accounts signal inattention.',
      fields:[{id:'socials',label:'Social profiles',type:'cards',guidance:'Active platforms only',min:1,max:6,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. Instagram',guidance:''},{id:'handle',label:'Handle or URL',ph:'e.g. @yourshop or https://instagram.com/...',guidance:''}]}]},
  ]},
  {num:'03',id:'shop',name:'Shop',sections:[
    {id:'shophero',name:'Shop page header',sub:'Minimal — let products lead',
      why:'Visitors are here to browse. Keep the header brief.',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'2–5 words',ph:'e.g. The Shop · Browse All · Our Products'},
        {id:'sub',label:'One-line intro (optional)',type:'text',guidance:'10–20 words',ph:'e.g. Handmade in small batches · ships within 3–5 business days.'},
      ]},
    {id:'collections',name:'Collections',sub:'Define your collections first — products will reference these',
      why:'Collections organize your products into browsable categories. Emerge supports up to 3 collections, Elevate up to 6. Define them here before adding products.',
      fields:[{id:'cols',label:'Collections (categories)',type:'rep',guidance:'Up to 3 for Emerge · give each a clear, short name',ph:'e.g. Candles · Skincare · Gift Sets',min:1,max:3}]},
    {id:'productlist',name:'Product catalog',sub:'One entry per product — reference your collection names above',
      why:'Victoria will set up each product in Squarespace based on what you provide here. Be as complete as possible — weight and dimensions are needed for shipping calculation.',
      fields:[{id:'prods',label:'Products',type:'cards',guidance:'Up to 20 products for Emerge',min:1,max:20,lbl:'Product',subs:[
        {id:'name',label:'Product name',ph:'e.g. Cedar + Vanilla Soy Candle',guidance:''},
        {id:'collection',label:'Collection / category',ph:'Enter the collection name exactly as listed above',guidance:''},
        {id:'short_desc',label:'Short description',ph:'15–30 words — for the product card on the shop page.',guidance:'15–30 words',multi:true},
        {id:'full_desc',label:'Full description',ph:'60–100 words — for the product detail page. What it is, what it does, who it\'s for, what makes it worth buying.',guidance:'60–100 words',multi:true},
        {id:'price',label:'Price',ph:'e.g. $28.00',guidance:''},
        {id:'sku',label:'SKU (optional)',ph:'e.g. CAN-001',guidance:''},
        {id:'type',label:'Physical or digital?',ph:'Physical / Digital',guidance:''},
        {id:'fulfillment',label:'In stock or made to order?',ph:'In Stock / Made to Order',guidance:''},
        {id:'qty',label:'Stock quantity',ph:'e.g. 12 (leave blank if made to order)',guidance:''},
        {id:'weight',label:'Weight',ph:'e.g. 1.2 lbs — required for shipping calculation',guidance:''},
        {id:'dims',label:'Dimensions (L × W × H)',ph:'e.g. 4 × 4 × 5 inches — required for shipping calculation',guidance:''},
        {id:'variations',label:'Variations (size, scent, color, etc.)',ph:'e.g. Scent: Cedar / Lavender / Vanilla',guidance:'Leave blank if no variations'},
        {id:'var_prices',label:'Price per variation (if prices differ)',ph:'e.g. S: $24, M: $28, L: $32',guidance:''},
        {id:'var_stock',label:'Stock per variation',ph:'e.g. Cedar: 8, Lavender: 5',guidance:''},
        {id:'related',label:'Related products (2–3 names)',ph:'e.g. Lavender Face Serum, Rose Hip Oil',guidance:''},
        {id:'care',label:'Care instructions',ph:'e.g. Trim wick to 1/4 inch before each burn',guidance:''},
        {id:'materials',label:'Materials / ingredients',ph:'e.g. 100% soy wax, cotton wick, fragrance oil',guidance:''},
        {id:'notes',label:'Notes for Victoria',ph:'Anything special about this product\'s setup.',guidance:''},
      ]}]},
    {id:'images_note',name:'Product images',sub:'Upload to your project folder',
      why:'Minimum 1 clean product shot per item on a neutral background. Recommended: 3–5 images per product. Format: JPG or PNG, minimum 1000px on shortest side. Organize in subfolders named by product.',
      fields:[
        {id:'pnote',label:'Product photos',type:'upnote',guidance:'Organize in subfolders named by product · file names should match product name or SKU'},
        {id:'img_notes',label:'Image notes for Victoria',type:'textarea',guidance:'Optional',ph:'Describe your folder structure, any hero shots to highlight, or variation images.'},
      ]},
  ]},
  {num:'04',id:'shipping',name:'Shipping',sections:[
    {id:'shippingmethod',name:'Shipping method',sub:'',
      why:'This determines how shipping costs are calculated at checkout. Choose the method that best fits your product weights and price points.',
      fields:[
        {id:'method',label:'Shipping method',type:'sel',options:['Flat rate (same price for all orders)','Free shipping on all orders','Free over a threshold (e.g. free over $50)','Carrier-calculated (real-time rates from USPS, UPS, etc.)']},
        {id:'flat_domestic',label:'Domestic flat rate (if flat rate)',type:'text',guidance:'',ph:'e.g. $6.00'},
        {id:'flat_intl',label:'International flat rate (if flat rate)',type:'text',guidance:'',ph:'e.g. $18.00 or N/A'},
        {id:'free_threshold',label:'Free shipping threshold (if applicable)',type:'text',guidance:'',ph:'e.g. Free shipping on orders over $75'},
      ]},
    {id:'carriers',name:'Carriers and international',sub:'',
      why:'Victoria needs to know which carriers you use and whether you ship internationally to configure shipping zones correctly.',
      fields:[
        {id:'carrier',label:'Carriers you use',type:'checks',options:['USPS','UPS','FedEx','Other']},
        {id:'carrier_other',label:'Other carrier name',type:'text',guidance:'Only if Other selected above',ph:''},
        {id:'international',label:'Do you ship internationally?',type:'sel',options:['Yes — worldwide','Yes — select countries only','No — domestic only']},
        {id:'intl_countries',label:'If select countries — which ones?',type:'textarea',guidance:'',ph:'e.g. Canada, United Kingdom, Australia'},
      ]},
    {id:'processing',name:'Processing and delivery',sub:'',
      why:'Sets customer expectations before they buy — one of the biggest sources of post-purchase frustration if not clearly communicated.',
      fields:[
        {id:'proc_time',label:'Processing / handling time',type:'text',guidance:'How long from order placed to order shipped',ph:'e.g. Ships within 3–5 business days'},
        {id:'expedited',label:'Do you offer expedited or express shipping?',type:'sel',options:['Yes','No']},
        {id:'expedited_detail',label:'If yes — describe options and pricing',type:'textarea',guidance:'',ph:'e.g. Priority Mail (2–3 days): $14.00 / Express (1–2 days): $28.00'},
        {id:'local_pickup',label:'Do you offer local pickup?',type:'sel',options:['Yes','No']},
        {id:'pickup_detail',label:'If yes — pickup address or instructions',type:'textarea',guidance:'',ph:''},
        {id:'local_delivery',label:'Do you offer local delivery?',type:'sel',options:['Yes','No']},
      ]},
    {id:'packaging',name:'Packaging',sub:'',
      why:'Lets Victoria communicate your packaging experience to customers on the site and in order confirmation emails.',
      fields:[
        {id:'pkg_type',label:'Packaging type',type:'sel',options:['Standard / plain packaging','Branded packaging','Eco-friendly / sustainable packaging']},
        {id:'pkg_notes',label:'Packaging notes for customers',type:'textarea',guidance:'Optional',ph:'e.g. All orders are wrapped in tissue paper and shipped in a branded kraft box.'},
      ]},
  ]},
  {num:'05',id:'policies',name:'Store Policies',sections:[
    {id:'returns',name:'Return policy',sub:'',
      why:'A clear return policy removes one of the biggest hesitations a new customer has before buying. Answer the questions first, then use the AI prompt to draft your policy.',

      fields:[
        {id:'accept_returns',label:'Do you accept returns?',type:'sel',options:['Yes','No — all sales final','It depends — I\'ll explain in notes']},
        {id:'return_window',label:'If yes — how many days from delivery?',type:'text',guidance:'',ph:'e.g. 14 days'},
        {id:'return_condition',label:'Condition required for return',type:'text',guidance:'',ph:'e.g. Unopened and unused, in original packaging'},
        {id:'non_returnable',label:'Items that are NOT returnable',type:'textarea',guidance:'',ph:'e.g. Personal care items, digital products, sale items, custom orders'},
        {id:'refund_type',label:'Refunds issued as',type:'sel',options:['Original payment method','Store credit','Exchange only','Assessed case by case']},
        {id:'return_policy_draft',label:'Your return policy (draft or final)',type:'textarea',guidance:'Enter your established return policy in plain language',ph:''},
      ]},
    {id:'fulfillment',name:'Fulfillment policy',sub:'',
      why:'Especially important if your products are made to order. Sets expectations before checkout so customers aren\'t surprised after they\'ve paid.',

      fields:[
        {id:'fulfill_method',label:'How do you fulfill orders?',type:'sel',options:['Ship from existing stock — orders go out as received','Made to order — each item is made after purchase','Mix of both — some in stock, some made to order','Digital delivery — sent automatically after purchase']},
        {id:'made_to_order_time',label:'If made to order — production time before shipping',type:'text',guidance:'',ph:'e.g. 5–7 business days'},
        {id:'cancellations',label:'Order cancellations',type:'sel',options:['Accepted any time before shipping','Accepted within a limited window (specify below)','Not accepted for made-to-order items','Assessed case by case']},
        {id:'cancel_window',label:'Cancellation window (if limited)',type:'text',guidance:'',ph:'e.g. Within 24 hours of placing the order'},
        {id:'digital_delivery',label:'For digital products — how are they delivered?',type:'sel',options:['Automatic download link sent via email after purchase','Link provided on confirmation page','Delivered manually by me','N/A — I don\'t sell digital products']},
        {id:'fulfill_policy_draft',label:'Your fulfillment policy (draft or final)',type:'textarea',guidance:'Enter your established fulfillment policy in plain language',ph:''},
      ]},
    {id:'privacy',name:'Privacy policy',sub:'',
      why:'Any store that collects customer information is legally required to have a privacy policy in most jurisdictions. This is not optional.',
      fields:[{id:'privacy_choice',label:'How would you like to handle your privacy policy?',type:'sel',options:['Add Termageddon to my build — handle setup for me ($49 setup + $129/year)','I already have a privacy policy — I\'ll provide the text','I\'ll write my own','Not sure — let\'s talk about it on a call']}]},
  ]},
  {num:'06',id:'about',name:'About',sections:[
    {id:'abouthero',name:'Hero',sub:'Brand founder story',
      why:'The About page builds the trust that converts browsers into buyers — especially for premium or handmade products.',

      fields:[{id:'headline',label:'Opening headline',type:'text',guidance:'6–14 words',ph:'e.g. Made by hand, with ingredients I\'d give my own family'}]},
    {id:'brandstory',name:'Full brand story',sub:'Origin, mission, values',
      why:'Product buyers want to know who made this, why, and what they stand for.',

      fields:[{id:'story',label:'Full brand story',type:'textarea',guidance:'180–260 words',ph:'How did this brand start? What problem were you solving? Who is behind it? What do you believe about the products you make and the people who use them?'}]},
    {id:'whymakes',name:'What makes your products different',sub:'Your differentiator',
      why:'Often in the ingredients, process, sourcing, or values.',
      fields:[{id:'diff',label:'What makes your products different',type:'textarea',guidance:'50–80 words',ph:'Ingredients, sourcing, process, values, what you never include — whatever genuinely differentiates what you make from what anyone else offers.'}]},
    {id:'aboutcta',name:'Closing CTA',sub:'',
      fields:[
        {id:'headline',label:'CTA headline',type:'text',guidance:'6–12 words',ph:'e.g. Ready to try it for yourself? Browse the collection.'},
        {id:'btn',label:'Button text',type:'text',guidance:'3–5 words',ph:'Shop Now'},
      ]},
  ]},
  {num:'07',id:'extras',name:'Extras and Add-ons',sections:[
    {id:'gifting',name:'Gift options',sub:'',
      why:'Gift messaging and wrapping can meaningfully increase average order value — especially for shops that sell giftable products.',
      fields:[
        {id:'gift_msg',label:'Do you want to offer gift messaging?',type:'sel',options:['Yes — customers can add a gift message at checkout','No']},
        {id:'gift_wrap',label:'Do you want to offer gift wrapping?',type:'sel',options:['Yes — as a free option','Yes — as a paid add-on','No']},
        {id:'gift_wrap_price',label:'If paid — gift wrapping price',type:'text',guidance:'',ph:'e.g. $4.00'},
      ]},
    {id:'discounts',name:'Discount and coupon codes',sub:'',
      why:'Launch codes and welcome discounts are a great way to drive first purchases. Victoria will set these up in Squarespace during the build.',
      fields:[{id:'codes',label:'Launch discount codes',type:'cards',guidance:'List any codes you want set up at launch',min:1,max:6,lbl:'Code',subs:[{id:'code',label:'Code',ph:'e.g. WELCOME10',guidance:''},{id:'type',label:'Discount type',ph:'e.g. 10% off all orders',guidance:''},{id:'exp',label:'Expiration (optional)',ph:'e.g. Expires Dec 31, 2025',guidance:''}]}]},
    {id:'email_mktg',name:'Email marketing',sub:'',
      why:'Collecting emails from day one is one of the highest-value things you can do for a new e-commerce store.',
      fields:[
        {id:'email_tool',label:'Email marketing platform (if any)',type:'sel',options:['Squarespace Email Campaigns','Mailchimp','Klaviyo','Flodesk','Other','Not set up yet']},
        {id:'email_other',label:'If Other — platform name',type:'text',guidance:'',ph:''},
        {id:'popup',label:'Do you want an email capture popup on the site?',type:'sel',options:['Yes — set up a popup with a discount incentive','Yes — set up a popup without a discount','No popup']},
        {id:'popup_incentive',label:'Popup incentive (if applicable)',type:'text',guidance:'',ph:'e.g. 10% off your first order'},
      ]},
    {id:'abandoned_cart',name:'Abandoned cart email [Elevate only]',sub:'',
      why:'Abandoned cart emails recover an average of 5–15% of abandoned carts. Elevate includes this setup.',
      fields:[{id:'cart_email',label:'Do you want an abandoned cart email configured? (Elevate only)',type:'sel',options:['Yes — please set this up','No — skip for now']}]},
  ]},
  {num:'08',id:'contact',name:'Contact',sections:[
    {id:'conthero',name:'Headline and statement',sub:'',
      fields:[
        {id:'headline',label:'Page headline',type:'text',guidance:'4–8 words',ph:'e.g. Questions? We\'re Happy to Help.'},
        {id:'statement',label:'Brief statement',type:'textarea',guidance:'15–30 words',ph:'e.g. For questions about your order, shipping, or products — reach out and we\'ll reply within 1–2 business days.'},
      ]},
    {id:'social',name:'Social and contact links',sub:'',
      fields:[
        {id:'email',label:'Business email address',type:'text',guidance:'',ph:'e.g. hello@yourbrand.com'},
        {id:'links',label:'Social media links',type:'cards',guidance:'Instagram, Pinterest, TikTok — whatever you are active on',min:1,max:5,lbl:'Platform',subs:[{id:'platform',label:'Platform',ph:'e.g. Instagram',guidance:''},{id:'url',label:'URL',ph:'',guidance:''}]},
      ]},
  ]},
];

const SHOP_ELEVATE=[
  ...SHOP_EMERGE.map(p=>{
    if(p.id==='shop')return{...p,sections:p.sections.map(s=>{
      if(s.id==='collections')return{...s,
        fields:[{id:'cols',label:'Collections (categories)',type:'rep',guidance:'Up to 6 for Elevate',ph:'e.g. Candles · Skincare · Gift Sets',min:1,max:6}]};
      if(s.id==='productlist')return{...s,
        fields:[{...s.fields[0],guidance:'Up to 20 products for Emerge — additional products in the Elevate section below'}]};
      return s;
    })};
    if(p.id==='about')return{...p,sections:[...p.sections,
      {id:'process',name:'Behind the product [Elevate]',sub:'How it is made',tag:'elevate',
        why:'Elevate About page goes deeper into process — the how behind the what.',
        fields:[{id:'process',label:'Your process or how products are made',type:'textarea',guidance:'80–150 words',ph:'Where materials come from, how products are made, what quality control looks like.'}]},
    ]};
    return p;
  }),
  {num:'09',id:'more_prods',name:'Additional products [Elevate]',tag:'elevate',sections:[
    {id:'extra_prods',name:'Products 21–50 [Elevate]',sub:'Same fields as your first 20 — up to 30 additional products',
      why:'Elevate supports up to 50 products total. Add your remaining products here using the same format.',
      fields:[{id:'prods',label:'Additional products',type:'cards',guidance:'Up to 30 more products',min:1,max:30,lbl:'Product',subs:[
        {id:'name',label:'Product name',ph:'',guidance:''},
        {id:'collection',label:'Collection / category',ph:'Enter the collection name exactly as listed',guidance:''},
        {id:'short_desc',label:'Short description',ph:'',guidance:'15–30 words',multi:true},
        {id:'full_desc',label:'Full description',ph:'',guidance:'60–100 words',multi:true},
        {id:'price',label:'Price',ph:'',guidance:''},
        {id:'type',label:'Physical or digital?',ph:'Physical / Digital',guidance:''},
        {id:'fulfillment',label:'In stock or made to order?',ph:'In Stock / Made to Order',guidance:''},
        {id:'qty',label:'Stock quantity',ph:'',guidance:''},
        {id:'weight',label:'Weight',ph:'e.g. 1.2 lbs',guidance:''},
        {id:'dims',label:'Dimensions (L × W × H)',ph:'e.g. 4 × 4 × 5 inches',guidance:''},
        {id:'variations',label:'Variations',ph:'',guidance:''},
        {id:'materials',label:'Materials / ingredients',ph:'',guidance:''},
      ]}]},
  ]},
  {num:'10',id:'blog_look',name:'Blog or Lookbook [Elevate]',tag:'elevate',sections:[
    {id:'choice',name:'Blog or Lookbook — choose one',sub:'',
      why:'Elevate adds one content page — Blog for SEO and brand storytelling, or Lookbook for visual product showcasing.',
      fields:[
        {id:'choice',label:'Which would you prefer?',type:'sel',options:['Blog — articles, tips, brand stories (good for SEO)','Lookbook — curated visual spreads showcasing products in use']},
        {id:'headline',label:'Page headline',type:'text',guidance:'1–3 words',ph:'e.g. The Journal · Lookbook · Stories'},
        {id:'firstcontent',label:'First article or lookbook spread',type:'textarea',guidance:'Blog: 400–600 words · Lookbook: describe the spread and provide images',ph:'Write your first piece of content, or describe what you want to feature.'},
      ]},
  ]},
  {num:'11',id:'faq_page',name:'FAQ page [Elevate]',tag:'elevate',sections:[
    {id:'faqpage',name:'Standalone FAQ page',sub:'Shipping, returns, care, and product questions',
      why:'Dedicated FAQ page reduces customer service volume and removes pre-purchase hesitation.',
      fields:[{id:'faqs',label:'All FAQ items',type:'cards',guidance:'8–15 questions covering shipping, returns, care, ingredients, and ordering',min:8,max:15,lbl:'Question',subs:[{id:'q',label:'Question',ph:'',guidance:''},{id:'a',label:'Answer',ph:'',guidance:'20–80 words',multi:true}]}]},
  ]},
];


/* ─── SPEAKER BLUEPRINT (flat-rate one-pager) ──────────────── */
const SPEAKER_BLUEPRINT=[
  {num:'01',id:'speaker',name:'The Speaker Blueprint — One Page',sections:[
    {id:'hero',name:'Hero',sub:'Your photo, name, and one-line positioning',
      why:'The first thing an event planner sees. It needs to say who you are and what you speak about — clearly enough that they know in five seconds whether to keep reading.',

      fields:[
        {id:'photo',label:'Speaker photo or speaking shot',type:'upnote',guidance:'1 image · high-resolution · ideally you on stage or a strong portrait'},
        {id:'name',label:'Name as it should appear',type:'text',guidance:'',ph:'e.g. Dr. Sabrina Jackson'},
        {id:'tagline',label:'One-line positioning',type:'text',guidance:'6–14 words',ph:'e.g. Helping leaders turn burnout into their next breakthrough.'},
        {id:'cta',label:'Primary CTA button text',type:'text',guidance:'3–6 words',ph:'e.g. Inquire About Booking'},
      ]},
    {id:'topics',name:'Speaking topics',sub:'2–4 talks or topic areas',
      why:'This is what event planners are actually shopping for. A planner scans this section before anything else — without it, the rest of the site can\'t do its job.',

      fields:[{id:'talks',label:'Speaking topics',type:'cards',guidance:'2–4 topics',min:2,max:4,lbl:'Topic',subs:[
        {id:'title',label:'Talk title',ph:'e.g. From Burnout to Breakthrough',guidance:'3–8 words'},
        {id:'desc',label:'Description',ph:'What this talk covers and what the audience walks away with.',guidance:'30–60 words',multi:true},
      ]}]},
    {id:'video',name:'Watch them speak',sub:'A clip of you on stage',
      why:'The single most important section on the page. Event organizers rarely book a speaker they haven\'t seen — this is what turns interest into an inquiry.',
      fields:[
        {id:'videourl',label:'Video link (YouTube or Vimeo)',type:'text',guidance:'2–5 minutes ideal',ph:'https://youtube.com/watch?v=...'},
        {id:'videonote',label:'Notes for Victoria',type:'textarea',guidance:'Optional',ph:'e.g. "Use the 3-minute clip from the 2024 keynote — that\'s my strongest one." If you don\'t have a clip yet, let Victoria know.'},
      ]},
    {id:'credentials',name:'Credentials and past venues',sub:'Where you\'ve spoken or been featured',
      why:'Scannable proof. A logo strip of recognizable names does more work in three seconds than a paragraph of bio ever could.',
      fields:[
        {id:'venues',label:'Past venues, conferences, publications, or features',type:'rep',guidance:'4–10 items',ph:'e.g. TEDx Detroit · Forbes · Essence Festival',min:3,max:10},
        {id:'logos',label:'Logo files (if you have them)',type:'upnote',guidance:'Optional · official logos for venues or publications listed above'},
      ]},
    {id:'about',name:'About',sub:'Who you are, beyond the topics',
      why:'A short, warm bio paired with a portrait. This is where a planner gets a sense of you as a person — not just a subject-matter expert.',

      fields:[
        {id:'bioshort',label:'Short bio',type:'textarea',guidance:'40–60 words',ph:'A quick-read version — who you are and what you speak about.'},
        {id:'biolong',label:'Long bio',type:'textarea',guidance:'120–160 words',ph:'The fuller story — background, what led you to this work, what you care about.'},
        {id:'portrait',label:'Portrait photo',type:'upnote',guidance:'1 photo · warm and approachable · can be the same as your hero photo'},
      ]},
    {id:'books',name:'Books (if applicable)',sub:'Skip this section if you don\'t have a published book',
      why:'Speakers who are also published authors get a credibility boost from their books — but this is a discovery layer, not a store.',
      fields:[
        {id:'hasbook',label:'Are you a published author?',type:'sel',options:['Yes — include my book(s)','No — skip this section']},
        {id:'books',label:'Your book(s)',type:'cards',guidance:'Leave blank if you selected "No" above',min:0,max:4,lbl:'Book',subs:[
          {id:'title',label:'Book title',ph:'e.g. The Breakthrough Mindset',guidance:''},
          {id:'cover',label:'Cover image',ph:'Upload the cover image to your project folder',guidance:''},
          {id:'link',label:'Retailer link',ph:'e.g. https://bookshop.org/...',guidance:''},
          {id:'desc',label:'One-line description',ph:'e.g. A practical guide to turning setbacks into your next chapter.',guidance:'10–20 words'},
        ]}]},
    {id:'testimonials',name:'Testimonials',sub:'2–3 quotes from event organizers or audiences',
      why:'Voice-of-the-buyer matters most here. Planners want to know what it\'s like to work with you and what your talk did for their audience.',
      fields:[{id:'quotes',label:'Testimonials',type:'cards',guidance:'2–3 quotes',min:2,max:3,lbl:'Testimonial',subs:[
        {id:'text',label:'Quote',ph:'Choose quotes that speak to the impact of the talk or the experience of working with you — not just "great speaker!"',guidance:'30–80 words',multi:true},
        {id:'attribution',label:'Name, role, and organization',ph:'e.g. Maria Lopez, Events Director, Detroit Chamber of Commerce',guidance:''},
      ]}]},
    {id:'inquiry',name:'Inquiry form',sub:'How event planners reach you',
      why:'The form is the conversion point of the entire site. Keep it short and warm — it should feel like the start of a conversation, not paperwork.',
      fields:[
        {id:'destemail',label:'Email address for inquiry submissions',type:'text',guidance:'',ph:'e.g. hello@yourname.com'},
        {id:'intro',label:'Short intro line above the form',type:'text',guidance:'8–18 words',ph:'e.g. Tell me a little about your event and I\'ll get back to you within 2 business days.'},
        {id:'fields',label:'Fields to include on the form',type:'checks',options:['Event type','Event date','Location','Expected audience size','Topic of interest','Budget range','Message / additional details']},
      ]},
    {id:'brand',name:'Branding and footer',sub:'Colors, social links, and final details',
      why:'Your site is branded around you — colors and fonts that match your voice, plus the social links and legal essentials that round out the footer.',
      fields:[
        {id:'colornote',label:'Color preferences',type:'textarea',guidance:'Optional',ph:'e.g. "Use the colors from my book cover" or "I like warm, earthy tones." If left blank, Victoria will choose from your Color Studio selection.'},
        {id:'social',label:'Social links for the footer',type:'rep',guidance:'Add as many as apply',ph:'e.g. instagram.com/yourname',min:1,max:6},
        {id:'privacy',label:'Privacy policy',type:'sel',options:['Use Termageddon (recommended — $149/yr billed annually)','I already have a privacy policy','I will handle it myself later']},
      ]},
  ]},
];

/* ─── The Blueprint Color Studio (embedded design step) ─── */
const COLOR_STUDIO_CSS=".cs-root{background:#FBF8F6;color:#252630;font:15px 'Google Sans Flex',sans-serif;max-width:1160px;width:100%;margin:auto;color-scheme:light}.cs-root *{box-sizing:border-box}.cs-root h1,.cs-root h2{font-family:'Google Sans Flex',sans-serif!important;font-weight:500!important;line-height:1.05;letter-spacing:-.04em;color:#252630!important;margin:14px 0}.cs-root h1{font-size:clamp(28px,4vw,42px)}.cs-root h2{font-size:clamp(23px,3vw,32px)}.cs-root p{line-height:1.65;margin:8px 0}.cs-root small{font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:500;color:#A77518}.cs-mast{display:flex;justify-content:space-between;align-items:center;padding:24px 4%;border-bottom:1px solid #D8D0C8}.cs-mast>span{font:500 28px 'Google Sans Flex',sans-serif}.cs-section{padding:25px 4%;border-bottom:1px solid #D8D0C8}.cs-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin:16px 0}.cs-root .cs-btn{border:1px solid #062372;border-radius:100px;padding:11px 19px;min-height:44px;background:transparent;color:#062372;font:500 .875rem 'Google Sans Flex',sans-serif!important;text-transform:uppercase;letter-spacing:.05em;cursor:pointer}.cs-root .cs-btn.active,.cs-root .cs-btn:hover:not(:disabled){background:#062372;color:#FBF8F6}.cs-btn:disabled{opacity:.4;cursor:default}.cs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0}.cs-root .cs-tile{background:#fff;color:#252630;text-align:left;padding:10px;border:1px solid #D8D0C8;border-radius:8px;cursor:pointer;min-width:0}.cs-tile.selected{outline:2px solid #062372;outline-offset:1px}.cs-mini{height:75px;display:flex;border-radius:4px;overflow:hidden}.cs-swatches{display:flex;height:14px;border-radius:4px;overflow:hidden;margin:10px 0}.cs-swatches span{flex:1}.cs-muted{font-size:12px;color:#625D59}.cs-pagination{display:flex;justify-content:center;align-items:center;gap:14px}.cs-preview{padding:10px;background:#F0E9E4;border-radius:8px}.cs-site{container-type:inline-size;background:var(--bg);color:var(--head);font-family:var(--bf);margin:auto;border:1px solid var(--border);overflow:hidden}.cs-site small{color:var(--head)!important}.cs-site nav,.cs-site footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 6%;border-bottom:1px solid var(--border);font-size:11px;color:var(--head)!important;background:var(--bg)}.cs-site nav strong{font-family:var(--hf);font-weight:var(--hw);font-size:26px;color:var(--head)!important}.cs-site .cs-headline,.cs-site .cs-subhead{font-family:var(--hf)!important;font-weight:var(--hw)!important;line-height:var(--lh);letter-spacing:var(--ls);color:var(--head)!important;margin:14px 0;opacity:1!important}.cs-headline{font-size:clamp(27px,6.5cqw,64px)}.cs-subhead{font-size:clamp(24px,4.8cqw,44px)}.cs-site p{color:var(--body)!important;font-size:clamp(12px,1.9cqw,17px);line-height:1.65}.cs-action{display:inline-block;border-radius:40px;background:var(--cta);color:var(--ctat)!important;padding:13px 20px;font-size:10px;text-transform:uppercase;font-weight:600}.cs-hero{padding:8% 6%;display:grid;grid-template-columns:1.1fr 1fr;gap:7%;align-items:center}.cs-hero img{width:100%;aspect-ratio:4/5;object-fit:cover;background:var(--soft)}.cs-services{padding:8% 6%;background:var(--soft);color:var(--sh)!important}.cs-site .cs-services .cs-subhead,.cs-site .cs-services small,.cs-site .cs-services strong{color:var(--sh)!important}.cs-site .cs-services p{color:var(--sb)!important}.cs-servicegrid{display:grid;grid-template-columns:repeat(3,1fr);gap:5%;margin-top:28px}.cs-servicegrid>div{border-top:1px solid var(--border);padding-top:18px}.cs-number{font-family:var(--hf);font-weight:var(--hw);font-size:26px;margin-bottom:12px}.cs-end{padding:9% 7%;background:var(--dark);color:var(--di)!important}.cs-site .cs-end .cs-headline,.cs-site .cs-end p,.cs-site .cs-end small{color:var(--di)!important}.cs-end .cs-action{background:var(--eb);color:var(--et)!important}.cs-site.mobile{max-width:340px}.cs-site.mobile .cs-hero,.cs-site.mobile .cs-servicegrid{grid-template-columns:1fr;gap:24px}.cs-site.mobile nav>div{display:none}.cs-root input:not([type=color]),.cs-root select,.cs-root textarea{background:white;color:#252630;border:1px solid #D8D0C8;border-radius:6px;padding:12px;font:inherit}.cs-root label{display:block;font-size:13px}.cs-root label input:not([type=color]),.cs-root textarea{display:block;width:100%;margin:8px 0}.cs-root textarea{min-height:90px}.cs-root input[type=color]{width:100%;height:44px}.cs-root details{margin-top:24px}.cs-root summary{cursor:pointer}.cs-check{display:flex;justify-content:space-between;border-bottom:1px solid #D8D0C8;padding:10px 0;font-size:13px}.cs-root button:focus-visible,.cs-root input:focus-visible{outline:2px solid #062372;outline-offset:3px}@container(max-width:390px){.cs-hero,.cs-servicegrid{grid-template-columns:1fr;gap:24px}.cs-site nav>div{display:none}}@media(max-width:600px){.cs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cs-root .cs-btn{padding:10px 15px;font-size:11px!important}.cs-mast>span{font-size:22px}.cs-preview{padding:4px}}\n\n .cs-root{padding-bottom:24px} .cs-site .cs-hero>img{min-width:0}\n.cs-root .cs-row>div,.cs-root .cs-row>span{max-width:100%;min-width:0}\n.cs-root .cs-row select{max-width:100%;min-width:0;min-height:44px}\n.cs-root .cs-action{max-width:100%;white-space:normal;overflow-wrap:anywhere}\n.cs-root .cs-site *{font-family:inherit}\n.cs-root .cs-site .cs-number{font-family:var(--hf)}\n.cs-root .cs-site nav strong{font-family:var(--hf);min-width:0;overflow-wrap:anywhere}\n.cs-root .cs-site .cs-hero>div{min-width:0}\n.cs-root .cs-site .cs-servicegrid{grid-template-columns:repeat(3,minmax(0,1fr))}\n.cs-root .cs-site .cs-servicegrid>div{min-width:0;overflow-wrap:anywhere}\n.cs-root .cs-preview{width:100%;min-width:0}\n.cs-root .cs-site.mobile .cs-servicegrid{grid-template-columns:1fr}\n.cs-root .cs-mode{justify-content:flex-start}\n.cs-root .cs-mode .cs-btn{white-space:normal}\n.cs-root .cs-summary{padding:16px 18px;background:#F0E9E4;border-radius:12px;margin:14px 0;overflow-wrap:anywhere}\n.cs-root .cs-summary strong{display:block;margin-bottom:5px}\n.cs-root .cs-check{gap:12px;align-items:start}\n.cs-root .cs-check span{text-align:right;white-space:nowrap}\n.cs-root .cs-footer-actions{justify-content:flex-end;gap:10px}\n.cs-root .cs-footer-actions .cs-btn:first-child{margin-right:auto}\n.cs-root .cs-empty{padding:14px;background:#F0E9E4;border-radius:10px}\n@container(max-width:520px){.cs-root .cs-site .cs-hero,.cs-root .cs-site .cs-servicegrid{grid-template-columns:1fr;gap:24px}.cs-site nav>div{display:none}}\n@media(max-width:600px){\n .cs-root{font-size:14px}.cs-section{padding:20px 16px}\n .cs-root .cs-btn{min-height:44px;padding:10px 14px;font-size:12px!important;letter-spacing:.025em}\n .cs-root .cs-grid{gap:9px}.cs-root .cs-tile{padding:8px;overflow-wrap:anywhere}\n .cs-root .cs-mode .cs-btn{width:100%}.cs-root .cs-row{justify-content:flex-start}\n .cs-root .cs-pagination{gap:8px;flex-wrap:wrap}\n .cs-root .cs-site nav,.cs-root .cs-site footer{padding:12px 6%}\n .cs-root .cs-site nav strong{font-size:21px}.cs-root .cs-headline{line-height:1.12}\n .cs-root .cs-check{font-size:12px}.cs-root .cs-footer-actions .cs-btn{width:100%;margin:0}\n}\n";
const ColorStudioModule=(()=>{
const raw = `Editorial minimal|The Edit|FAF9F6 EAE6DF 222320 222320 494945 222320 FFFFFF 92734F D5D0C8|CIQB
Editorial minimal|Paper & Ink|FDFCF8 EDEBE5 252A34 252A34 484C54 252A34 FFFFFF 9C7952 D8D6CF|CI
Editorial minimal|Monograph|FFFFFF F0F0EE 171717 171717 484848 B92324 FFFFFF D93632 DADADA|CIQ
Quiet luxury|Studio Stone|F5F2ED E4DED5 403B35 38332E 59534C 51483E FFFFFF A79783 CFC6BA|CBIQ
Quiet luxury|Cashmere|FBF8F4 EBE3D9 4A3931 40342D 60544B 695447 FFFFFF B7A18B D9CFC3|BCI
Quiet luxury|Limestone|F7F6F1 E6E5DC 383D36 333830 51564D 414C3D FFFFFF A9AB91 D1D2C6|BQIC
Bold contemporary|Electric Modern|FFFFFF EFEDFF 2922B5 201C35 454153 3026D1 FFFFFF DDF65B DCD9E8|CIQ
Bold contemporary|Signal Orange|FFFFFF F4F1EC 20242B 20242B 454952 B83C0D FFFFFF FF713D DDDDD7|QIC
Bold contemporary|Ultramarine|F9FAFF E7ECFF 152D9A 17254D 3C4760 2048CE FFFFFF 87BFFF D3DDF5|CQI
Modern professional|Modern Heritage|FFFFFF EDF1F5 172D46 172D46 414C58 174E82 FFFFFF A9C5DC D2DAE4|CQ
Modern professional|Pacific|F8FCFC E1F0F0 123F49 123F49 37545A 12616A FFFFFF 7BD4C6 CADFDF|CBQ
Modern professional|Clear Perspective|FFFFFF EEF1F7 252D42 252D42 4A5264 3D507C FFFFFF B5C2DB D5DCE8|CQ
Organic luxury|Maison Verde|FAF7EF E6E8DC 183B30 183B30 424C43 183B30 FFFFFF B69A64 D5D9CA|BCI
Organic luxury|Olive Atelier|FBFAF3 E9E9D8 333D25 333D25 505440 515F32 FFFFFF C7B56E D7DAC6|BQIC
Organic luxury|Cypress|F6F5EF DDE8E0 12392F 163B32 3B5147 1F604B FFFFFF A6C5A0 C6D9CC|BCQ
Warm contemporary|Sienna House|FFF9F3 F2E3D5 482C24 482C24 59483F A23E28 FFFFFF D9A478 E3CDBB|BIQ
Warm contemporary|Adobe|FBF5EC ECD9C5 533B2C 4D362A 624F43 87472F FFFFFF D7A16B DCC8B6|QBI
Warm contemporary|Honey & Cocoa|FFFDF6 F7EBD1 35271D 35271D 594B3E 79501D FFFFFF EBBE58 E7D7B7|BCIQ
Feminine editorial|Plum Theory|FCFAF7 F0E8EF 45213E 45213E 534650 713B66 FFFFFF DCE8B5 DED3DB|BIC
Feminine editorial|Rosewood|FFF9F7 F4E4E3 572C38 572C38 634B50 873D50 FFFFFF E1A6AC E6D2D4|BI
Feminine editorial|Mulberry|FDF9F6 EEE5ED 342137 342137 58465A 693568 FFFFFF CAA9D3 DED1DF|BCI
Industrial modern|Foundry|F5F5F2 E3E4E1 24292C 24292C 4B5154 9B3D20 FFFFFF D58A54 CDD0CD|QIC
Industrial modern|Concrete & Steel|F8F9FA E2E7EA 28343D 28343D 46545D 31566D FFFFFF 94B3C3 CDD6DC|QC
Industrial modern|Carbon|FFFFFF ECEDEB 1C211F 1C211F 444C48 1C211F FFFFFF E2C943 D2D5D2|QI
Soft contemporary|Blue Hour|FAFCFF E6EFF9 233D61 233D61 45566D 355E92 FFFFFF B6D4F0 D3DFED|BCI
Soft contemporary|Butter Studio|FFFEF8 F9F0D2 3C3A2C 3C3A2C 565346 505B37 FFFFFF ECD16E E7DFC6|BIC
Soft contemporary|Lilac Form|FDFBFF F0EAF7 39304D 39304D 51495E 635082 FFFFFF C9B5E8 E2D9EC|BCI
Heritage luxury|Oxblood|FBF7EE EDE3D4 4B1724 4B1724 584346 711F35 FFFFFF B89A60 DED0BC|CIB
Heritage luxury|Racing Green|FAF8EF E8E8DA 133C2F 133C2F 435147 235340 FFFFFF C4A66B D6D8C7|CQBI
Heritage luxury|Old Money Blue|FAF7F0 EAE5DA 1E2D43 1E2D43 454D59 293F61 FFFFFF BFA67D D8D1C3|CIQ
Playful sophisticated|Digital Garden|FAFCF5 E8F0E1 183D31 183D31 3D5046 205642 FFFFFF DDFB55 D1DFCC|BICQ
Playful sophisticated|Sunday Club|FFFCF2 F6EED8 253D83 253D83 424B64 304DA0 FFFFFF F3A4BB E4DCCB|BIC
Playful sophisticated|Poolside|FFFFFF E2F4F2 15444B 15444B 38565A 006B78 FFFFFF FF8B71 CCE5E2|BIQ
Dark editorial|Midnight Society|151C2A 222C3C 0D1320 F7F2E8 C7CEDA E0BD79 171D29 E0BD79 414C5D|CI
Dark editorial|Espresso Noir|261E1B 382B25 191310 F9EFE5 D8C6B9 DAB997 261E1B DAB997 59463B|BIC
Dark editorial|Night Garden|142B25 213D33 0D211A F3F2E6 C4D4C8 C7E4A2 142B25 C7E4A2 415B4F|BCIQ`;
const palettes = raw.split('\n').map((r, id) => { const [family, name, hex, tags] = r.split('|'); return { id, family, name, colors: hex.split(' ').map(x => '#' + x), tags }; });
const roles = ['Main background', 'Soft background', 'Dark background', 'Headings', 'Body text', 'Primary CTA', 'CTA text', 'Accent', 'Border'];
const types = [{ name: 'Editorial', heading: 'Newsreader', weight: 300, body: 'DM Sans', line: 1.05, tracking: '-.04em', desc: 'Refined & expressive' }, { name: 'Modern', heading: 'Manrope', weight: 500, body: 'DM Sans', line: 1.1, tracking: '-.045em', desc: 'Clean & confident' }, { name: 'Approachable', heading: 'Plus Jakarta Sans', weight: 800, body: 'Plus Jakarta Sans', line: 1.12, tracking: '-.045em', desc: 'Bold & welcoming' }];
const initial = { id: 3, type: 0, favorites: [], overrides: {}, preferences: [], notes: '', business: '', blueprint: 'consultation', mode: 'explore' };
const colorsFor = (s, id) => s.overrides[id] || palettes[id].colors;
function specification(value, profile={}, blueprint='quote') {
    const s={...initial,...value};
    const mode=['explore','existing','later'].includes(s.mode)?s.mode:'explore';
    const spec={mode,business:profile.biz||'',blueprint,confirmed:!!s.confirmed,preferences:s.preferences,notes:s.notes};
    if(mode==='explore') {
        const p=palettes[s.id]||palettes[initial.id], t=types[s.type]||types[initial.type];
        Object.assign(spec,{
            palette:p.name,aesthetic:p.family,
            typography:{...t,bodyWeight:400},
            colors:Object.fromEntries(roles.map((r,i)=>[r,colorsFor(s,p.id)[i].toUpperCase()])),
            favorites:s.favorites.filter(id=>palettes[id]).map(id=>({
                name:palettes[id].name,
                colors:Object.fromEntries(roles.map((r,i)=>[r,colorsFor(s,id)[i].toUpperCase()]))
            }))
        });
    } else if(mode==='existing') {
        spec.existingColors=profile.existingColors||'Not provided';
        spec.existingFonts=profile.existingFonts||'Not provided';
    }
    return spec;
}
const modeLabel=mode=>({explore:'Explore a new design direction',existing:'Keep existing brand',later:'Decide with Victoria'}[mode]||'Not provided');
function designFields(value,profile,blueprint) {
    const spec=specification(value,profile,blueprint);
    const fields={
        'Design direction':modeLabel(spec.mode),
        'Design selection status':spec.confirmed?'Confirmed by client':'Not yet confirmed',
        'Visual preferences':spec.preferences.join(', ')||'(none selected)',
        'Design notes':spec.notes||'(not provided)'
    };
    if(spec.mode==='explore'){
        fields['Color palette']=spec.palette;
        fields['Palette aesthetic']=spec.aesthetic;
        fields['Font pairing']=spec.typography.name+' — Heading: '+spec.typography.heading+' '+spec.typography.weight+' · Body: '+spec.typography.body+' '+spec.typography.bodyWeight;
        fields['Color Studio color roles']=Object.entries(spec.colors).map(([role,hex])=>role+': '+hex).join('\n');
        fields['Color Studio favorites']=spec.favorites.length?spec.favorites.map((f,i)=>(i+1)+'. '+f.name+' — '+Object.entries(f.colors).map(([r,v])=>r+': '+v).join(' | ')).join('\n'):'(none selected)';
    } else if(spec.mode==='existing'){
        fields['Color palette']='Use existing brand — '+spec.existingColors;
        fields['Font pairing']='Use existing brand — '+spec.existingFonts;
    } else {
        fields['Color palette']='To be decided with Victoria';
        fields['Font pairing']='To be decided with Victoria';
    }
    return fields;
}
function designSummary(value,profile,blueprint) {
    return ['THE BLUEPRINT COLOR STUDIO — DESIGN DIRECTION','Business: '+(profile.biz||'Not provided'),'Blueprint: '+blueprint,'',...Object.entries(designFields(value,profile,blueprint)).map(([label,val])=>label+': '+val)].join('\n');
}
const actions = { consultation: 'Book a consultation', booking: 'Book an appointment', quote: 'Request a quote', inquiry: 'Send an inquiry', shop: 'Shop now', speaker: 'Inquire about booking' };
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
const ink = h => ratio('#FFFFFF', h) > ratio('#000000', h) ? '#FFFFFF' : '#000000';
const photo1 = 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85', photo2 = 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85';
function ColorStudio({ value, onChange, profile, blueprint, onNext, onBack }) {
    const s = { ...initial, ...value, business: profile.biz||'', blueprint: blueprint||'quote' };
    const update = p => onChange({ ...s, ...p, confirmed: p.confirmed===true });
    const [family, setFamily] = useState('All'), [recommended, setRecommended] = useState(false), [short, setShort] = useState(false), [page, setPage] = useState(0), [mobile, setMobile] = useState(false), [status, setStatus] = useState('');
    const tag = s.blueprint === 'consultation' ? 'C' : s.blueprint === 'booking' ? 'B' : s.blueprint === 'quote' ? 'Q' : 'I', list = palettes.filter(p => (family === 'All' || p.family === family) && (!recommended || p.tags.includes(tag)) && (!short || s.favorites.includes(p.id))).sort((a, b) => Number(b.tags.includes(tag)) - Number(a.tags.includes(tag)));
    const pages = Math.max(1, Math.ceil(list.length / 6)), pg = Math.min(page, pages - 1);
    const p = palettes[s.id], t = types[s.type], c = colorsFor(s, s.id), [bg, soft, dark, head, body, cta, ctat, accent, border] = c, di = ink(dark), sh = ratio(head, soft) >= 4.5 ? head : ink(soft), sb = ratio(body, soft) >= 4.5 ? body : ink(soft), eb = ratio(accent, dark) >= 3 ? accent : di;
    const vars = { '--bg': bg, '--soft': soft, '--dark': dark, '--head': head, '--body': body, '--cta': cta, '--ctat': ctat, '--border': border, '--sh': sh, '--sb': sb, '--di': di, '--eb': eb, '--et': ink(eb), '--hf': `"${t.heading}",${s.type === 0 ? 'serif' : 'sans-serif'}`, '--bf': `"${t.body}",sans-serif`, '--hw': t.weight, '--lh': t.line, '--ls': t.tracking };
    const action = actions[s.blueprint] || actions.inquiry, btn = (label, fn, active = false) => React.createElement("button", { type: "button", className: 'cs-btn ' + (active ? 'active' : ''), onClick: fn }, label);
    const exportData = () => designSummary(s,profile,blueprint);
    const download = () => { const url = URL.createObjectURL(new Blob([exportData()], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'blueprint-color-direction.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    return React.createElement("div", { className: "cs-root" },
        React.createElement("section", { className: "cs-section" },
            React.createElement("small", null, "The Blueprint Color Studio"),
            React.createElement("h1", null, "Find a look that feels like you."),
            React.createElement("p", null, "Choose a visual direction for your website, or keep your existing brand. Your choices are saved with your intake and sent to Victoria when you submit the guide."),
            React.createElement("div", { className: "cs-row cs-mode" },
                btn('Explore a new direction', () => update({ mode: 'explore' }), s.mode === 'explore'),
                btn('Keep my existing brand', () => update({ mode: 'existing' }), s.mode === 'existing'),
                btn('Decide with Victoria', () => update({ mode: 'later' }), s.mode === 'later'))),
        s.mode === 'explore' && React.createElement("div", null,
            React.createElement("section", { className: "cs-section" },
                React.createElement("div", { className: "cs-row" },
                    React.createElement("select", { "aria-label": "Aesthetic", value: family, onChange: e => { setFamily(e.target.value); setPage(0); } }, ['All', ...new Set(palettes.map(x => x.family))].map(x => React.createElement("option", { key: x, value: x }, x === 'All' ? 'All aesthetics' : x))),
                    btn('Recommended for my Blueprint', () => { setRecommended(!recommended); setPage(0); }, recommended),
                    btn(`♡ Favorites (${s.favorites.length})`, () => { setShort(!short); setPage(0); }, short)),
                React.createElement("div", { className: "cs-row" },
                    React.createElement("strong", null, "Explore color directions"),
                    React.createElement("span", null,
                        list.length,
                        " directions")),
                React.createElement("div", { className: "cs-grid" }, list.slice(pg * 6, pg * 6 + 6).map(x => { const a = colorsFor(s, x.id); return React.createElement("button", { type: "button", key: x.id, className: 'cs-tile ' + (s.id === x.id ? 'selected' : ''), onClick: () => update({ id: x.id }) },
                    React.createElement("div", { className: "cs-mini", style: { background: a[0], color: a[3] } },
                        React.createElement("div", { style: { flex: 2, padding: 10, font: '300 30px Newsreader,serif' } },
                            "Aa.",
                            React.createElement("div", { style: { height: 5, width: '50%', background: a[5], borderRadius: 5 } })),
                        React.createElement("div", { style: { flex: 1, background: a[2], borderBottom: `12px solid ${a[7]}` } })),
                    React.createElement("div", { className: "cs-swatches" }, [0, 1, 2, 5, 7].map(i => React.createElement("span", { key: i, style: { background: a[i] } }))),
                    React.createElement("strong", null,
                        x.name,
                        " ",
                        s.favorites.includes(x.id) && '♥'),
                    React.createElement("div", { className: "cs-muted" }, x.family)); })),
                !list.length && React.createElement("p", {className:"cs-empty"}, "No directions match these filters. Clear Favorites or change the aesthetic to browse more."),
                list.length>0 && React.createElement("div", { className: "cs-pagination" },
                    React.createElement("button", { type: "button", className: "cs-btn", disabled: !pg, onClick: () => setPage(pg - 1) }, "Previous"),
                    pg + 1,
                    " of ",
                    pages,
                    React.createElement("button", { type: "button", className: "cs-btn", disabled: pg === pages - 1, onClick: () => setPage(pg + 1) }, "Next"))),
            React.createElement("section", { className: "cs-section" },
                React.createElement("small", null, "Typography direction"),
                React.createElement("h2", null, "Give your colors a voice."),
                React.createElement("p", null, "Try any typography style with any color direction."),
                React.createElement("div", { className: "cs-grid" }, types.map((x, i) => React.createElement("button", { type: "button", key: x.name, className: 'cs-tile ' + (s.type === i ? 'selected' : ''), onClick: () => update({ type: i }) },
                    React.createElement("div", { style: { fontFamily: x.heading, fontWeight: x.weight, fontSize: 38 } }, "Aa."),
                    React.createElement("strong", null, x.name),
                    React.createElement("div", { className: "cs-muted" }, x.desc)))),
                React.createElement("div", { className: "cs-row" },
                    React.createElement("div", null,
                        React.createElement("small", null, "Selected direction"),
                        React.createElement("h2", null, p.name),
                        React.createElement("span", null,
                            p.family,
                            " \u00B7 ",
                            t.name)),
                    btn(s.favorites.includes(s.id) ? '♥ Saved' : '♡ Save direction', () => { if (s.favorites.includes(s.id))
                        update({ favorites: s.favorites.filter(x => x !== s.id) });
                    else if (s.favorites.length < 3)
                        update({ favorites: [...s.favorites, s.id] });
                    else
                        setStatus('Remove a favorite before adding another.'); })),
                status==='Remove a favorite before adding another.' && React.createElement("p",{role:"status",className:"cs-muted"},status),
                React.createElement("div", { className: "cs-row" },
                    React.createElement("span", null, "Live website preview"),
                    React.createElement("div", null,
                        btn('Desktop', () => setMobile(false), !mobile),
                        " ",
                        btn('Mobile', () => setMobile(true), mobile))),
                React.createElement("div", { className: "cs-preview" },
                    React.createElement("div", { className: 'cs-site ' + (mobile ? 'mobile' : ''), style: vars },
                        React.createElement("nav", null,
                            React.createElement("strong", null, s.business || 'Forma.'),
                            React.createElement("div", null,
                                "About\u3000 Services\u3000 ",
                                React.createElement("span", { className: "cs-action" }, action))),
                        React.createElement("div", { className: "cs-hero" },
                            React.createElement("div", null,
                                React.createElement("small", null, "A thoughtful approach"),
                                React.createElement("div", { className: "cs-headline" },
                                    "Good work.",
                                    React.createElement("br", null),
                                    "Meaningful connections."),
                                React.createElement("p", null, "Personalized services for people who value quality, care, and a more considered experience."),
                                React.createElement("span", { className: "cs-action" },
                                    action,
                                    " \u2197")),
                            React.createElement("img", { src: photo1, alt: "Illustrative workspace photograph", loading:"lazy" })),
                        React.createElement("div", { className: "cs-services" },
                            React.createElement("small", null, "What you can expect"),
                            React.createElement("div", { className: "cs-subhead" }, "Care in every detail."),
                            React.createElement("div", { className: "cs-servicegrid" }, ['Personal attention', 'Thoughtful solutions', 'A clear process'].map((x, i) => React.createElement("div", { key: x },
                                React.createElement("div", { className: "cs-number" },
                                    "0",
                                    i + 1,
                                    "."),
                                React.createElement("strong", null, x),
                                React.createElement("p", null, "Considered support for your individual needs."))))),
                        React.createElement("div", { className: "cs-hero" },
                            React.createElement("img", { src: photo2, alt: "Illustrative work-in-progress photograph", loading:"lazy" }),
                            React.createElement("div", null,
                                React.createElement("small", null, "The difference"),
                                React.createElement("div", { className: "cs-subhead" }, "Designed around you."),
                                React.createElement("p", null, "Every person and every project is different. Your experience should reflect that."),
                                React.createElement("span", { style: { borderBottom: `2px solid ${accent}` } }, "Get to know us \u2197"))),
                        React.createElement("div", { className: "cs-end" },
                            React.createElement("small", null, "Your next step"),
                            React.createElement("div", { className: "cs-headline" }, "Something good starts with a conversation."),
                            React.createElement("p", null, "Tell us what you're looking for."),
                            React.createElement("span", { className: "cs-action" },
                                action,
                                " \u2197")),
                        React.createElement("footer", null,
                            s.business || 'Forma.',
                            " ",
                            React.createElement("span", null, "Thoughtfully delivered.")))),
                React.createElement("div", { className: "cs-swatches", style: { height: 40 } }, [0, 1, 2, 3, 5, 7].map(i => React.createElement("span", { key: i, style: { background: c[i] } }))),
                React.createElement("p", { className: "cs-muted" }, "Illustrative preview. Final design and photography will be tailored to your business."))),
        React.createElement("section", { className: "cs-section" },
            React.createElement("small", null, "Make it personal"),
            React.createElement("h2", null, "Your preferences."),
            s.mode === 'existing' && React.createElement("p", null,
                "Existing colors: ",
                (profile === null || profile === void 0 ? void 0 : profile.existingColors) || 'Not provided',
                React.createElement("br", null),
                "Existing fonts: ",
                (profile === null || profile === void 0 ? void 0 : profile.existingFonts) || 'Not provided',
                React.createElement("br", null),
                "You can edit these in Business Profile. Add any additional guidance below."),
            s.mode === 'later' && React.createElement("p", null,"You can share a few visual preferences or notes with Victoria without choosing a palette or fonts today."),
            React.createElement("div", { className: "cs-row" }, ['More understated', 'More colorful', 'Lighter', 'Darker', 'Warmer', 'Cooler', 'More luxurious', 'More approachable', 'Not sure yet'].map(x => React.createElement("span", { key: x }, btn(x, () => update({ preferences: s.preferences.includes(x) ? s.preferences.filter(v => v !== x) : x==='Not sure yet' ? [x] : [...s.preferences.filter(v=>v!=='Not sure yet'),x] }), s.preferences.includes(x))))),
            React.createElement("label", null,
                "Notes",
                React.createElement("textarea", { value: s.notes, onChange: e => update({ notes: e.target.value }), placeholder: "Tell your designer what you like or would change." })),
            s.mode === 'explore' && React.createElement("details", null,
                React.createElement("summary", null, "Advanced color customization (optional)"),
                React.createElement("div", { className: "cs-grid" }, c.map((v, i) => React.createElement("label", { key: i },
                    React.createElement("input", { type: "color", value: v, onChange: e => update({ overrides: { ...s.overrides, [s.id]: c.map((x, j) => i === j ? e.target.value : x) } }) }),
                    roles[i],
                    React.createElement("br", null),
                    v))),
                btn('Reset original colors', () => { const o = { ...s.overrides }; delete o[s.id]; update({ overrides: o }); }),
                React.createElement("h3", null, "Color contrast checks"),
                [['Main heading', head, bg], ['Main body', body, bg], ['Alternate heading', sh, soft], ['Alternate body', sb, soft], ['Primary button', ctat, cta], ['Dark text', di, dark], ['Dark button', ink(eb), eb]].map(([n, a, b]) => React.createElement("div", { className: "cs-check", key: n },
                    n,
                    React.createElement("span", null,
                        ratio(a, b).toFixed(2),
                        ":1 \u00B7 ",
                        ratio(a, b) >= 4.5 ? 'AA pass' : 'Needs review'))))),
        React.createElement("section", { className: "cs-section" },
            React.createElement("small", null, "Review your design direction"),
            React.createElement("h2", null, "Ready to continue?"),
            React.createElement("div", { className: "cs-summary" },
                React.createElement("strong", null, modeLabel(s.mode)),
                s.mode==='explore' ? React.createElement("div",null,
                    React.createElement("p",null,p.name," · ",p.family," · ",t.name),
                    React.createElement("div", {className:"cs-swatches",style:{height:24}},c.map((color,i)=>React.createElement("span",{key:i,style:{background:color},title:roles[i]+": "+color}))),
                    React.createElement("p",{className:"cs-muted"},"Favorites: "+(s.favorites.map(i=>palettes[i].name).join(' · ')||'None saved')+" — your current selection is the primary direction."),
                    s.favorites.length>0 && React.createElement("div",{className:"cs-row"},s.favorites.map(id=>React.createElement("button",{type:"button",key:id,className:"cs-btn",onClick:()=>{update({id});setStatus("Selected "+palettes[id].name+".");}},palettes[id].name)))
                ) : s.mode==='existing' ? React.createElement("p",null,"Your existing brand colors and fonts will be included in the intake from your Business Profile.") : React.createElement("p",null,"No new color palette or font pairing will be submitted as selected. Victoria will receive your preferences and notes.")),
            React.createElement("p", null, "Your design direction will be included automatically when you submit your completed intake. No separate email or upload is needed."),
            React.createElement("div", { className: "cs-row" },
                btn('Download a copy', download),
                btn('Copy summary', async () => { try {
                    await navigator.clipboard.writeText(exportData());
                    setStatus('Summary copied.');
                }
                catch {
                    setStatus('Clipboard unavailable. Download a copy instead.');
                } })),
            React.createElement("p", { role: "status" }, status),
            React.createElement("div",{className:"cs-row cs-footer-actions"},
                btn('← Back',onBack),
                btn('Continue to content guide →',()=>{update({confirmed:true});onNext();},true))));
}

return { ColorStudio, designFields, specification, initial };
})();
const ColorStudio=ColorStudioModule.ColorStudio;

/* ─── Tour Overlay ───────────────────────────────────────── */
const TOUR_STOPS = [
  { icon:'👋', title:'Welcome to your intake!',
    text:'This walks you through every section of your site one at a time. It takes most people 45–60 minutes. Click Next for a quick orientation, or skip straight to the form.' },
  { icon:'📊', title:'Track your progress',
    text:'The bar at the top fills as you complete sections. The counter on the right shows exactly how far along you are. You\'ll see it update with every section you finish.' },
  { icon:'🗂️', title:'Navigate by section',
    text:'Every page and section of your site is listed in the left panel. Completed sections show a colored dot. You can jump to any section at any time — your answers are saved as you go.' },
  { icon:'💡', title:'Why it matters',
    text:'Each section opens with a callout explaining how that specific content affects your site\'s performance. Worth a quick read before you start writing — it gives context for what Victoria is building.' },
  { icon:'✦', title:'Stuck? Use the AI prompt',
    text:'First paste your business learning prompt into your chosen AI. Keep that conversation open and use each section prompt in the same conversation. Review and edit every draft.' },
  { icon:'📝', title:'Word count guide',
    text:'The word count below each text field turns green when you\'re in the target range. If it\'s grey you\'re under — if it\'s red you\'ve gone a bit over. These ranges are Victoria\'s recommendations, not hard limits.' },
  { icon:'✓', title:'You\'re all set!',
    text:'Work through the sections at your own pace. You can stop and come back — just don\'t close the tab without submitting. When you finish the last section, hit Submit and Victoria takes it from there.' },
];

function TourOverlay({bpMeta,onDone,isMobile}){
  const[step,setStep]=useState(0);
  const stop=TOUR_STOPS[step];
  const isLast=step===TOUR_STOPS.length-1;
  const showSidebarNote=step===2&&isMobile;

  // Pointer hints for desktop — which part of UI to look at
  const hints=['','top of the screen →','left panel →','colored callout below →','the button below →','below text fields →',''];
  const hint=!isMobile&&hints[step]?`Look for: ${hints[step]}`:'';

  return<div style={{
    position:'fixed',inset:0,background:'rgba(0,0,0,0.65)',zIndex:9999,
    display:'flex',alignItems:'center',justifyContent:'center',padding:20,
  }}>
    <div style={{
      background:'#FBF8F6',borderRadius:16,padding:'28px 28px 24px',
      maxWidth:400,width:'100%',boxShadow:'0 24px 80px rgba(0,0,0,0.35)',
      position:'relative',
    }}>
      {/* Step dots */}
      <div style={{display:'flex',gap:5,marginBottom:20,justifyContent:'center'}}>
        {TOUR_STOPS.map((_,i)=>(
          <div key={i} style={{width:i===step?18:6,height:6,borderRadius:3,background:i===step?bpMeta.color:i<step?`${bpMeta.color}55`:'rgba(37,38,48,0.12)',transition:'all 0.3s'}}/>
        ))}
      </div>
      {/* Icon */}
      <div className="tour-icon" style={{fontSize:32,textAlign:'center',marginBottom:12}}>{stop.icon}</div>
      {/* Title */}
      <h2 style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:22,fontWeight:400,color:'#252630',textAlign:'center',marginBottom:10,lineHeight:1.2}}>{stop.title}</h2>
      {/* Text */}
      <p style={{fontSize:13.5,color:'#252630',lineHeight:1.7,textAlign:'center',marginBottom:hint?8:20}}>{stop.text}</p>
      {/* Hint */}
      {hint&&<div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9.5,color:bpMeta.color,letterSpacing:'0.08em',textTransform:'uppercase',textAlign:'center',marginBottom:18}}>{hint}</div>}
      {/* Mobile note for sidebar step */}
      {showSidebarNote&&<div style={{background:`${bpMeta.color}0e`,borderLeft:`2px solid ${bpMeta.color}`,padding:'8px 12px',borderRadius:'0 2px 2px 0',fontSize:12,color:'#252630',marginBottom:14}}>On mobile, use the Back and Next buttons to move between sections — the section indicator below the header shows where you are.</div>}
      {/* Buttons */}
      <div style={{display:'flex',gap:10,justifyContent:'center'}}>
        <button onClick={onDone} style={{background:'none',border:'1px solid rgba(37,38,48,0.16)',borderRadius:9999,padding:'10px 22px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,color:'#625D59',cursor:'pointer'}}>
          Skip tour
        </button>
        <button className="tour-next" onClick={()=>isLast?onDone():setStep(s=>s+1)} style={{background:bpMeta.color,color:'white',border:'none',borderRadius:9999,padding:'10px 24px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,fontWeight:500,cursor:'pointer',transition:'filter 0.15s'}}>
          {isLast?'Start the intake →':'Next →'}
        </button>
      </div>
      {/* Counter */}
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,color:'rgba(37,38,48,0.25)',textAlign:'center',marginTop:14,letterSpacing:'0.06em'}}>{step+1} of {TOUR_STOPS.length}</div>
    </div>
  </div>;
}

/* ─── Link Generator ─────────────────────────────────────── */
function LinkGenerator({onBack}){
  const PW='101055@PurplePanda';
  const[unlocked,setUnlocked]=useState(()=>{try{return sessionStorage.getItem('tpc_gen_auth')==='1';}catch(e){return false;}});
  const[pw,setPw]=useState('');
  const[err,setErr]=useState(false);
  const[drive,setDrive]=useState('');
  const[bp,setBp]=useState('quote');
  const[tier,setTier]=useState('emerge');
  const[copied,setCopied]=useState(false);
  const meta=BP_META[bp];
  const base=window.location.href.split('?')[0];
  const params=new URLSearchParams({blueprint:bp,tier});
  if(drive)params.set('drive',drive);
  const link=`${base}?${params.toString()}`;
  const copy=()=>{navigator.clipboard.writeText(link).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2500);});};
  const tryUnlock=()=>{
    if(pw===PW){try{sessionStorage.setItem('tpc_gen_auth','1');}catch(e){}setUnlocked(true);setErr(false);}
    else{setErr(true);setPw('');}
  };
  if(!unlocked)return<div style={{minHeight:'100vh',background:'#252630',display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
    <div style={{background:'#FBF8F6',borderRadius:16,padding:'36px 32px',maxWidth:380,width:'100%',boxShadow:'0 24px 80px rgba(0,0,0,0.4)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:8}}>Victoria only</div>
      <h2 style={{fontSize:24,fontWeight:400,color:'#252630',marginBottom:6}}>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif"}}>Link </span>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>Generator</span>
      </h2>
      <p style={{fontSize:13,color:'#625D59',lineHeight:1.65,marginBottom:24}}>This tool is for Victoria to generate client intake links. Enter the password to continue.</p>
      <div style={{marginBottom:12}}>
        <input
          type="password"
          value={pw}
          onChange={e=>{setPw(e.target.value);setErr(false);}}
          onKeyDown={e=>e.key==='Enter'&&tryUnlock()}
          placeholder="Password"
          style={{...st.input,marginBottom:err?8:0,borderColor:err?'#062372':'rgba(37,38,48,0.12)'}}
          autoFocus
        />
        {err&&<div style={{fontSize:12,color:'#062372',marginTop:4}}>Incorrect password. Try again.</div>}
      </div>
      <button onClick={tryUnlock} style={{background:'#252630',color:'white',border:'none',borderRadius:9999,padding:'12px 28px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13.5,fontWeight:500,cursor:'pointer',width:'100%'}}>
        Unlock →
      </button>
      <button onClick={onBack} style={{background:'none',border:'none',padding:0,fontFamily:"'Google Sans Flex', sans-serif",fontSize:12,color:'#625D59',cursor:'pointer',marginTop:16,display:'block'}}>← Back to client view</button>
    </div>
  </div>;
  return<div style={{minHeight:'100vh',background:'#FBF8F6',fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>
    <div style={{height:50,background:'#252630',display:'flex',alignItems:'center',gap:12,padding:'0 24px'}}>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:14,fontWeight:400,color:'white',letterSpacing:'0.02em'}}>The Blueprint System</span>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'#D6A03B',background:'rgba(214,160,59,0.2)',padding:'3px 8px',borderRadius:12,letterSpacing:'0.08em',textTransform:'uppercase'}}>Link Generator · Victoria</span>
    </div>
    <div style={{maxWidth:560,margin:'0 auto',padding:'48px 24px'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:8}}>For Victoria only</div>
      <h1 style={{fontSize:28,fontWeight:400,color:'#252630',marginBottom:8}}>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif"}}>Generate a client </span>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>intake link</span>
      </h1>
      <p style={{fontSize:14,color:'#625D59',lineHeight:1.7,marginBottom:32}}>Select the blueprint and tier, paste the client's Drive folder link, and copy the URL for their welcome email.</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:20}}>
        <div>
          <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:6}}>Blueprint</div>
          <select style={{...st.input,cursor:'pointer'}} value={bp} onChange={e=>setBp(e.target.value)}>
            {Object.entries(BP_META).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}
          </select>
        </div>
        {bp!=='speaker'&&<div>
          <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:6}}>Tier</div>
          <select style={{...st.input,cursor:'pointer'}} value={tier} onChange={e=>setTier(e.target.value)}>
            <option value="emerge">Emerge — $149/mo</option>
            <option value="elevate">Elevate — $349/mo</option>
          </select>
        </div>}
        {bp==='speaker'&&<div style={{background:`${meta.color}0e`,border:`1px solid ${meta.color}33`,borderRadius:12,padding:'10px 14px',display:'flex',alignItems:'center'}}>
          <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.08em',textTransform:'uppercase',color:'#A77518'}}>Flat Rate — $1,000</span>
        </div>}
      </div>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:6}}>Client Google Drive folder link</div>
        <input style={st.input} value={drive} onChange={e=>setDrive(e.target.value)} placeholder='Paste the shared Drive folder URL here'/>
        <div style={{fontSize:12,color:'#625D59',marginTop:5}}>Set folder to "Anyone with the link can view" before sending.</div>
      </div>
      <div style={{background:'#fff',border:'1px solid rgba(37,38,48,0.12)',borderRadius:12,padding:16,marginBottom:16}}>
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
          <div style={{width:10,height:10,borderRadius:'50%',background:meta.color,flexShrink:0}}/>
          <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#625D59'}}>{meta.name} · {meta.name==='Speaker Blueprint'?'One-Page':(tier==='elevate'?'Elevate':'Emerge')}</span>
        </div>
        <div style={{fontSize:12,color:'#252630',wordBreak:'break-all',lineHeight:1.6,marginBottom:12}}>{link}</div>
        <button onClick={copy} style={{background:copied?'rgba(91,109,74,0.12)':'rgba(37,38,48,0.04)',border:'1px solid rgba(37,38,48,0.12)',borderRadius:9999,padding:'7px 14px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.06em',textTransform:'uppercase',color:copied?'#5B6D4A':'#625D59',cursor:'pointer',transition:'all 0.15s'}}>
          {copied?'✓ Copied!':'Copy link'}
        </button>
      </div>
      <div style={{background:'rgba(91,109,74,0.06)',borderLeft:'2px solid #5B6D4A',borderRadius:'0 2px 2px 0',padding:'12px 16px',fontSize:13,color:'#252630',lineHeight:1.65,marginBottom:32}}>
        <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#5B6D4A',marginBottom:4}}>How to use</div>
        Select the blueprint and tier from the discovery call. Paste the client's Drive folder link. Copy the URL and paste into their welcome email. The intake loads pre-configured for their build.
      </div>
      <button onClick={onBack} style={{background:'none',border:'none',padding:0,fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,color:'#625D59',cursor:'pointer'}}>← Back</button>
    </div>
  </div>;
}

/* ─── Landing Page ────────────────────────────────────────── */
function LandingPage({onStart,driveUrl,bpMeta,tier,onGenerator}){
  const isSpeaker=bpMeta.name==='Speaker Blueprint';
  const timeEstimate=isSpeaker?'25–35 minutes':'45–60 minutes';
  const checklist=isSpeaker?[
    'A high-resolution photo of you — on stage or a strong portrait',
    'A link to a video of you speaking (YouTube or Vimeo, 2–5 minutes ideal)',
    'A list of past venues, conferences, or features',
    '2–3 testimonials from event organizers or audiences',
    'Your book(s) if you have any — cover images and retailer links',
    'Social media profile links',
  ]:[
    'Your logo file (PNG or SVG with transparent background)',
    'Brand colors — hex codes if you have them',
    'Your best photos — finished work, headshots, or product images',
    'Any genuine reviews or testimonials you have permission to share (if available)',
    'Your established service list, inclusions and ideal client for each service',
    'Your confirmed prices or pricing method, client process and relevant policies',
    'Any credentials, certifications, or professional standing',
    'Your social media profile links',
  ];
  return<div style={{minHeight:'100vh',background:'#FBF8F6',fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>
    <div style={{height:50,background:'#252630',display:'flex',alignItems:'center',gap:12,padding:'0 24px'}}>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:14,fontWeight:400,color:'white',letterSpacing:'0.02em'}}>The Blueprint System</span>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'rgba(255,255,255,0.9)',background:'rgba(255,255,255,0.12)',padding:'3px 8px',borderRadius:12,letterSpacing:'0.04em',textTransform:'uppercase',flexShrink:0}}>{bpMeta.name} · {bpMeta.name==='Speaker Blueprint'?'One-Page':(tier==='elevate'?'Elevate':'Emerge')}</span>
    </div>
    <div style={{maxWidth:600,margin:'0 auto',padding:'36px 18px 60px'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:10}}>Your website starts here</div>
      <h1 style={{fontSize:38,fontWeight:400,color:'#252630',lineHeight:1.2,marginBottom:16,letterSpacing:'-0.01em'}}>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif"}}>Let's build your site.</span><br/>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>Start with your content.</span>
      </h1>
      <p style={{fontSize:16,color:'#252630',lineHeight:1.7,marginBottom:12}}>This intake walks you through every section of your {bpMeta.name} — one at a time, in the same order your site is built. For each section you will find clear guidance on what to write, how long it should be, and why it matters.</p>
      <p style={{fontSize:16,color:'#252630',lineHeight:1.7,marginBottom:32}}>When you submit, Victoria receives everything organized and ready to build from. Most clients finish in <strong>{timeEstimate}</strong>.</p>
      <div style={{background:'#fff',border:'1px solid rgba(37,38,48,0.12)',borderRadius:12,padding:20,marginBottom:32}}>
        <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:14}}>Before you start — have these ready</div>
        {checklist.map((item,i)=><div key={i} style={{display:'flex',gap:12,marginBottom:10,fontSize:13.5,color:'#252630',lineHeight:1.5}}>
          <div style={{width:20,height:20,background:`${bpMeta.color}18`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,fontSize:11,color:bpMeta.color,fontWeight:500,marginTop:1}}>{i+1}</div>
          {item}
        </div>)}
      </div>
      {driveUrl&&<div style={{background:`${bpMeta.color}0e`,border:`1px solid ${bpMeta.color}33`,borderRadius:12,padding:16,marginBottom:28,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
        <div>
          <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:3}}>Your project folder</div>
          <div style={{fontSize:13,color:'#252630'}}>Upload your photos and files here as you go through the intake.</div>
        </div>
        <button onClick={()=>window.open(driveUrl,'_blank','noopener,noreferrer')} style={{background:bpMeta.color,color:'white',border:'none',borderRadius:9999,padding:'10px 22px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,fontWeight:500,cursor:'pointer',flexShrink:0}}>
          📁 Open folder →
        </button>
      </div>}
      <div style={{background:'#252630',borderRadius:12,padding:'16px 20px',marginBottom:32,fontSize:13,color:'rgba(255,255,255,0.65)',lineHeight:1.7}}>
        <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',display:'block',marginBottom:4}}>AI writing prompts</span>
        After completing your Business Profile and Business Details, you'll receive one personalized learning prompt. If you choose to use AI, paste it into a new conversation first, then copy the optional section-specific writing prompts into that same conversation. You can also write every section yourself.
      </div>
      <button className="lp-btn" onClick={onStart} style={{background:bpMeta.color,color:'white',border:'none',borderRadius:9999,padding:'15px 36px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:18,fontWeight:400,cursor:'pointer',letterSpacing:'0.01em',transition:'all 0.15s',display:'inline-flex',alignItems:'center',gap:10}}>
        Start my intake →
      </button>
      <div style={{marginTop:40,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.12)'}}>
        <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.08em',textTransform:'uppercase',color:'#625D59',marginBottom:8}}>For Victoria</div>
        <button onClick={onGenerator} style={{background:'none',border:'none',padding:0,fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,color:bpMeta.color,cursor:'pointer',textDecoration:'underline',textUnderlineOffset:3}}>Generate a client intake link →</button>
      </div>
    </div>
  </div>;
}

/* ─── Business Profile Step ──────────────────────────────── */
const TONE_OPTIONS=['Professional and polished','Warm and approachable','Straight-talking and no-nonsense','Friendly and conversational','Confident and straightforward'];

function ProfileStep({profile,setProfile,onNext,bpMeta}){
  const isMobile=useIsMobile();
  const upd=(k,v)=>setProfile(p=>({...p,[k]:v}));
  const pf=(label,key,ph,hint)=><div style={{marginBottom:20}}>
    <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:4}}>{label}</div>
    {hint&&<div style={{fontSize:12,color:'#625D59',marginBottom:6}}>{hint}</div>}
    <input style={st.input} value={profile[key]||''} onChange={e=>upd(key,e.target.value)} placeholder={ph}/>
  </div>;
  return<div style={{flex:1,overflowY:'auto',padding:'26px 34px 40px',background:'#FBF8F6'}}>
    <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:6}}>Step 01 of 03</div>
    <h1 style={{fontSize:26,fontWeight:400,color:'#252630',lineHeight:1.2,margin:'0 0 4px'}}>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif"}}>Business </span>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>profile</span>
    </h1>
    <p style={{fontSize:13,color:'#625D59',marginBottom:20}}>First, tell us about your business. Next, document your established business details. Together, these answers create the optional learning prompt that prepares your AI to help you write your website.</p>
    <div style={{background:`${bpMeta.color}0e`,borderLeft:`2px solid ${bpMeta.color}`,padding:'10px 14px',marginBottom:24,fontSize:13,lineHeight:1.65,color:'#252630'}}>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',display:'block',marginBottom:4}}>How this is used</span>
      Your answers will be used to generate a business learning prompt for you to review and copy into an AI tool of your choice. They are also included in your completed intake submission. Only share information you are comfortable sending to that AI provider.
    </div>
    {pf(bpMeta.name==='Speaker Blueprint'?'Your name':'Business name','biz',bpMeta.name==='Speaker Blueprint'?'e.g. Dr. Sabrina Jackson':'e.g. Austin Greenworks · Naomi Crawford Photography',null)}
    {pf('Your name (owner)','owner','e.g. Marcus Johnson · Naomi Crawford',null)}
    {pf(bpMeta.name==='Speaker Blueprint'?'What you speak about':'Type of business','type',bpMeta.name==='Speaker Blueprint'?'e.g. leadership, creative resilience, burnout recovery':'e.g. landscaping company · wedding photographer · licensed esthetician','Be specific — this goes directly into your AI prompts.')}
    {pf(bpMeta.name==='Speaker Blueprint'?'Where you\'re based':'Primary service area or location','area',bpMeta.name==='Speaker Blueprint'?'e.g. Based in Detroit · available to travel':'e.g. Austin, TX · Portland, Oregon',bpMeta.name==='Speaker Blueprint'?'Speakers can note travel availability here.':'City and region or full coverage area.')}
    {pf('In business since (year)','since','e.g. 2014',null)}
    {pf(bpMeta.name==='Speaker Blueprint'?'Your ideal audience or event type':'Your ideal customer','ideal',bpMeta.name==='Speaker Blueprint'?'e.g. corporate leadership conferences · university audiences · women\'s retreats':'e.g. busy Austin homeowners · couples planning intimate Portland weddings',bpMeta.name==='Speaker Blueprint'?'The audience or event type you\'re the best fit for.':'The person most likely to hire you or buy from you.')}
    <div style={{marginBottom:20}}>
      <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:4}}>What sets you apart</div>
      <div style={{fontSize:12,color:'#625D59',marginBottom:6}}>The one or two things that genuinely differentiate you from anyone else doing what you do.</div>
      <textarea style={{...st.input,minHeight:72,resize:'vertical',lineHeight:1.6}} value={profile.differentiator||''} onChange={e=>upd('differentiator',e.target.value)} placeholder='e.g. Same-day quotes guaranteed · or · I only take 20 weddings a year so every client gets my full attention · or · All products handmade in small batches with organic ingredients'/>
    </div>
    <div style={{marginBottom:24}}>
      <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:8}}>Tone preference</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
        {TONE_OPTIONS.map(t=><button key={t} onClick={()=>upd('tone',t)} style={{background:profile.tone===t?bpMeta.color:'#fff',color:profile.tone===t?'white':'#252630',border:`1px solid ${profile.tone===t?bpMeta.color:'rgba(37,38,48,0.12)'}`,borderRadius:9999,padding:'7px 14px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13,cursor:'pointer',transition:'all 0.15s'}}>{t}</button>)}
      </div>
    </div>

    {/* ── Contact details ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:14}}>Contact details</div>
      {pf('Business email address','email','e.g. hello@yourbusiness.com','This will be used for site contact forms and is not shared with anyone.')}
      {pf('Business phone number (optional)','phone','e.g. (512) 555-0123',null)}
      {pf('Business address (if brick and mortar or service area)','address','e.g. 123 Main St, Austin TX 78701 · or · Serving all of Metro Detroit',null)}
    </div>
    {/* ── Online presence ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:14}}>Online presence</div>
      {pf('Existing website URL (if you have one)','existingUrl','e.g. https://www.yoursite.com · or · None',null)}
      {pf('Any other online presence','otherLinks','e.g. Linktree, Etsy shop, Google Business Profile — paste links separated by commas',null)}
    </div>
    {/* ── Existing brand ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:6}}>Existing brand (if you have one)</div>
      <p style={{fontSize:12,color:'#625D59',marginBottom:14,lineHeight:1.6}}>If you already have brand colors and fonts, enter them here. If you are starting fresh, leave these blank — you will choose your palette and font pairing on the next step.</p>
      {pf('Existing brand colors (hex codes)','existingColors','e.g. #2C4A3E, #F5F0E8, #C4956A · or · None yet — I\'ll choose on the next step',null)}
      {pf('Existing brand fonts (if you know them)','existingFonts','e.g. Playfair Display for headings, Lato for body · or · None yet',null)}
    </div>
    {/* ── Inspiration ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:14}}>Design inspiration</div>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:4}}>Websites you love the look or feel of</div>
        <div style={{fontSize:12,color:'#625D59',marginBottom:6}}>Paste URLs if possible — can be any industry, not just yours.</div>
        <textarea style={{...st.input,minHeight:68,resize:'vertical',lineHeight:1.6}} value={profile.inspoLove||''} onChange={e=>upd('inspoLove',e.target.value)} placeholder={'e.g. https://www.tonyrobbins.com · https://www.studiodiy.com\nWhat I love about them: clean layouts, strong CTAs, confident copy'}/>
      </div>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:4}}>Styles or vibes to avoid</div>
        <div style={{fontSize:12,color:'#625D59',marginBottom:6}}>Anything you definitely do not want — colors, styles, layouts, energy.</div>
        <textarea style={{...st.input,minHeight:56,resize:'vertical',lineHeight:1.6}} value={profile.inspoAvoid||''} onChange={e=>upd('inspoAvoid',e.target.value)} placeholder={'e.g. Dark backgrounds, overly corporate feels, clip art, Comic Sans energy'}/>
      </div>
    </div>
    {/* ── Privacy policy ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:6}}>Privacy policy</div>
      <div style={{background:'rgba(37,38,48,0.04)',borderLeft:'2px solid rgba(37,38,48,0.16)',padding:'10px 14px',marginBottom:14,fontSize:12.5,color:'#252630',lineHeight:1.7}}>
        Because your site will collect visitor information through forms, a privacy policy is a legal requirement. The Pier Collective offers Termageddon — an auto-updating privacy policy service that keeps you covered as laws change. Setup is $49 + $129/year, and we handle everything.
      </div>
      <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:8}}>Would you like to add Termageddon to your plan?</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
        {['Yes — please add Termageddon to my plan','No — I already have a privacy policy','No — I will handle it myself later'].map(opt=>(
          <button key={opt} onClick={()=>upd('termageddon',opt)} style={{background:profile.termageddon===opt?bpMeta.color:'#fff',color:profile.termageddon===opt?'white':'#252630',border:`1px solid ${profile.termageddon===opt?bpMeta.color:'rgba(37,38,48,0.12)'}`,borderRadius:9999,padding:'7px 14px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:12.5,cursor:'pointer',transition:'all 0.15s'}}>{opt}</button>
        ))}
      </div>
    </div>
    {/* ── Anything else ── */}
    <div style={{marginTop:28,paddingTop:24,borderTop:'1px solid rgba(37,38,48,0.10)',marginBottom:28}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:6}}>Anything else?</div>
      <div style={{fontSize:12,color:'#625D59',marginBottom:8}}>Anything else you would like Victoria to know about your business or your vision for the site.</div>
      <textarea style={{...st.input,minHeight:80,resize:'vertical',lineHeight:1.6}} value={profile.anythingElse||''} onChange={e=>upd('anythingElse',e.target.value)} placeholder={'e.g. I want the site to feel very different from competitors in my area. I also have a launch date in mind — April 1st.'}/>
    </div>
    <button onClick={onNext} style={{background:bpMeta.color,color:'#fff',border:'none',borderRadius:9999,padding:'12px 28px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:13.5,fontWeight:500,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:6}}>
      Next: Business Details →
    </button>
  </div>;
}

/* ─── Main Intake ────────────────────────────────────────── */
function Intake({profile,details,driveUrl,bpMeta,pages,bpKey,tier,design,onGoToProfile,onGoToDesign,onGoToDetails,onGoToLearning,step,setStep,data,setData,done,setDone}){
  const ALL=pages.flatMap(p=>p.sections.map(s=>({...s,page:p})));
  const[ai,setAi]=useState(false);
  const[mobileNav,setMobileNav]=useState(false);
  const[expandedPage,setExpandedPage]=useState(null);
  const[submitted,setSubmitted]=useState(false);
  const[submitting,setSubmitting]=useState(false);
  const[error,setError]=useState('');
  const isMobile=useIsMobile();
  const tourKey=`tpc_tour_done_${bpKey}`;
  const[showTour,setShowTour]=useState(false);
  useEffect(()=>{
    try{ if(!localStorage.getItem(tourKey))setShowTour(true); }catch(e){}
  },[]);
  const dismissTour=()=>{
    try{localStorage.setItem(tourKey,'1');}catch(e){}
    setShowTour(false);
  };
  const total=ALL.length;
  const cur=ALL[step];
  const pct=Math.round(done.size/total*100);
  const setField=(sid,fid,v)=>setData(p=>({...p,[sid]:{...(p[sid]||{}),[fid]:v}}));
  const get=(sid,fid,def)=>data[sid]?.[fid]??def;
  const next=()=>{setDone(p=>new Set([...p,step]));setAi(false);if(step<total-1)setStep(step+1);};
  const back=()=>{setAi(false);if(step>0)setStep(step-1);};
  const jump=i=>{setAi(false);setStep(i);setMobileNav(false);};
  const aiPlan=sectionAIPlan(cur,bpKey);
  const promptText=aiPlan?buildSectionPrompt(cur,profile,data,bpKey,tier,details):'';
  useEffect(()=>{if(!isMobile)setMobileNav(false);},[isMobile]);

  const handleSubmit=async()=>{
    setSubmitting(true);setError('');setDone(p=>new Set([...p,step]));
    try{
      const payload=buildPayload(bpKey,tier,profile,data,pages,design,details);
      const res=await fetch(FORMSPREE,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
      if(res.ok){setSubmitted(true);}else{setError('Something went wrong. Please try again or email your content directly to Victoria.');}
    }catch(e){setError('Network error. Please check your connection and try again.');}
    finally{setSubmitting(false);}
  };

  if(submitted)return<div style={{height:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'#FBF8F6',textAlign:'center',padding:40}}>
    <div style={{width:52,height:52,background:bpMeta.color,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16,fontSize:22,color:'white'}}>✓</div>
    <h1 style={{fontSize:32,fontWeight:400,color:'#252630',marginBottom:8}}>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif"}}>Content </span>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",color:'#252630'}}>submitted</span>
    </h1>
    <p style={{fontSize:14,color:'#625D59',lineHeight:1.7,maxWidth:380,marginBottom:24}}>Your content is on its way to Victoria. She will review everything and be in touch within 2 business days. Your site will be live within two weeks of receiving complete content.</p>
    <div style={{padding:'14px 20px',background:`${bpMeta.color}0e`,borderRadius:12,borderLeft:`2px solid ${bpMeta.color}`,fontSize:13,color:'#252630',maxWidth:380,textAlign:'left'}}>
      <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',marginBottom:6}}>What happens next</div>
      Victoria reviews your content and follows up with any clarifying questions. Once confirmed, your build begins.
    </div>
  </div>;

  return<>
    {showTour&&<TourOverlay bpMeta={bpMeta} onDone={dismissTour} isMobile={isMobile}/>}
    {/* Top header bar */}
    <div style={{minHeight:isMobile?54:50,background:'#252630',display:'flex',alignItems:'center',gap:isMobile?8:12,padding:isMobile?'0 16px':'0 20px',flexShrink:0}}>
      {!isMobile&&<span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:14,fontWeight:400,color:'white',letterSpacing:'0.02em'}}>The Blueprint System</span>}
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'rgba(255,255,255,0.9)',background:'rgba(255,255,255,0.12)',padding:'3px 8px',borderRadius:12,letterSpacing:'0.04em',textTransform:'uppercase',flexShrink:0}}>{bpMeta.name.replace(' Blueprint','')}</span>
      <div style={{flex:1,height:3,background:'rgba(255,255,255,0.1)',borderRadius:2,overflow:'hidden'}}>
        <div style={{height:'100%',background:bpMeta.color,width:pct+'%',transition:'width 0.4s ease'}}/>
      </div>
      <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'#C5C5CD',flexShrink:0}}>{done.size}/{total}</span>
      {isMobile&&<button onClick={()=>setShowTour(true)} style={{background:'none',border:'none',color:'rgba(255,255,255,0.4)',fontSize:16,cursor:'pointer',padding:'0 4px',flexShrink:0}} title="Show tour">?</button>}
    </div>
    {/* Mobile page and section navigation */}
    {isMobile&&<div className="tpc-mobile-nav-bar">
      <button type="button" className="tpc-nav-trigger" onClick={()=>{setMobileNav(v=>!v);setExpandedPage(cur.page.id);}} aria-expanded={mobileNav} aria-controls="tpc-mobile-pages">☰ &nbsp; Pages &amp; sections</button>
      <span className="tpc-current-location">{cur.page.name} / {cur.name.replace(' [Elevate]','').replace(' [New]','')}</span>
    </div>}
    {isMobile&&mobileNav&&<div className="tpc-mobile-menu" id="tpc-mobile-pages" role="navigation" aria-label="Jump to any page or section">
      <div className="tpc-menu-heading"><strong>Go to a page or section</strong><button type="button" onClick={()=>setMobileNav(false)} aria-label="Close navigation">✕</button></div>
      <div className="tpc-menu-scroll">
        <div className="tpc-menu-group-label">Getting started</div>
        <button className="tpc-menu-link" onClick={()=>{setMobileNav(false);onGoToProfile();}}>Business Profile</button>
        {ACTIVE_BLUEPRINTS.includes(bpKey)&&<>
          <button className="tpc-menu-link" onClick={()=>{setMobileNav(false);onGoToDetails();}}>Business Details</button>
          <button className="tpc-menu-link" onClick={()=>{setMobileNav(false);onGoToLearning();}}>AI Learning Prompt</button>
        </>}
        <button className="tpc-menu-link" onClick={()=>{setMobileNav(false);onGoToDesign();}}>The Color Studio</button>
        <div className="tpc-menu-group-label">Website content</div>
        {pages.map(pg=>{
          const first=ALL.findIndex(s=>s.page.id===pg.id);
          const isExpanded=expandedPage===pg.id;
          return <div key={pg.id} className="tpc-menu-page">
            <button type="button" className={'tpc-menu-page-btn'+(cur.page.id===pg.id?' current':'')} onClick={()=>setExpandedPage(isExpanded?null:pg.id)} aria-expanded={isExpanded}>
              <span>{pg.num} &nbsp; {pg.name}</span><span>{isExpanded?'−':'+'}</span>
            </button>
            {isExpanded&&<div className="tpc-menu-sections">{pg.sections.map(sec=>{
              const idx=ALL.findIndex(s=>s.id===sec.id&&s.page.id===pg.id);
              return <button key={sec.id} type="button" className={'tpc-menu-section'+(idx===step?' active':'')} onClick={()=>jump(idx)} aria-current={idx===step?'step':undefined}>
                <span className="tpc-menu-dot">{done.has(idx)?'✓':'•'}</span><span>{sec.name.replace(' [Elevate]','').replace(' [New]','')}</span>
              </button>;
            })}</div>}
          </div>;
        })}
      </div>
    </div>}
    <div style={{flex:1,display:'flex',overflow:'hidden'}}>
      {/* Sidebar — desktop only */}
      {!isMobile&&<div className="tpc-desktop-sidebar" style={{width:220,background:'#252630',overflowY:'auto',flexShrink:0,padding:'8px 0 24px'}}>
        {/* Back to earlier steps */}
        <div style={{padding:'10px 14px 6px',borderBottom:'1px solid rgba(255,255,255,0.06)',marginBottom:6}}>
          <button onClick={onGoToProfile} style={{display:'flex',alignItems:'center',gap:6,background:'none',border:'none',padding:'4px 6px 4px 0',cursor:'pointer',color:'#C5C5CD',fontFamily:"'Google Sans Flex', sans-serif",fontSize:11,width:'100%',textAlign:'left',transition:'color 0.15s'}}
            onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.7)'}
            onMouseLeave={e=>e.currentTarget.style.color='#C5C5CD'}>
            <span style={{fontSize:9}}>←</span> Business Profile
          </button>
          {ACTIVE_BLUEPRINTS.includes(bpKey)&&<><button className="tpc-sidebar-link" onClick={onGoToDetails}>← Business Details</button><button className="tpc-sidebar-link" onClick={onGoToLearning}>← AI Learning Prompt</button></>}
          <button onClick={onGoToDesign} style={{display:'flex',alignItems:'center',gap:6,background:'none',border:'none',padding:'4px 6px 4px 0',cursor:'pointer',color:'#C5C5CD',fontFamily:"'Google Sans Flex', sans-serif",fontSize:11,width:'100%',textAlign:'left',transition:'color 0.15s'}}
            onMouseEnter={e=>e.currentTarget.style.color='rgba(255,255,255,0.7)'}
            onMouseLeave={e=>e.currentTarget.style.color='#C5C5CD'}>
            <span style={{fontSize:9}}>←</span> The Color Studio
          </button>
        </div>
        {pages.map(pg=>{
          const si=ALL.findIndex(s=>s.page.id===pg.id);
          return<div key={pg.id}>
            <div onClick={()=>jump(si)} style={{padding:'8px 14px 5px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:9.5,letterSpacing:'0.1em',textTransform:'uppercase',color:'#D6A03B',display:'flex',alignItems:'center',gap:6,cursor:'pointer',userSelect:'none'}}>
              <span style={{fontSize:8.5,background:'rgba(255,255,255,0.07)',borderRadius:12,padding:'1px 5px'}}>{pg.num}</span>
              {pg.name}
              {pg.tag&&<span style={{fontSize:8,color:bpMeta.color,opacity:0.7}}>E</span>}
            </div>
            {pg.sections.map(sec=>{
              const idx=ALL.findIndex(s=>s.id===sec.id&&s.page.id===pg.id);
              const isOn=idx===step,isDn=done.has(idx);
              return<div key={sec.id} className={`sb-s${isOn?' on':''}${isDn&&!isOn?' dn':''}`} style={{'--bp-color':bpMeta.color}} onClick={()=>jump(idx)}>
                <div style={{width:5,height:5,borderRadius:'50%',background:isDn?'#D6A03B':'rgba(255,255,255,0.15)',flexShrink:0}}/>
                {sec.name.replace(' [Elevate]','').replace(' [New]','').substring(0,30)}
              </div>;
            })}
          </div>;
        })}
      </div>}
      {/* Main content area */}
      <div key={step} className="tpc-intake-main" style={{flex:1,minWidth:0,overflowY:'auto',padding:isMobile?'22px 18px 42px':'26px 34px 40px',background:'#FBF8F6'}}>
        {!isMobile&&<div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518'}}>
          Page {cur.page.num} — {cur.page.name}
        </div>}
        <h1 style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:isMobile?22:26,fontWeight:400,color:'#252630',lineHeight:1.2,margin:isMobile?'6px 0 2px':'4px 0 2px'}}>
          {cur.name.replace(' [Elevate]','').replace(' [New]','')}
          {cur.tag&&<span style={{fontSize:12,fontWeight:400,color:bpMeta.color,marginLeft:8,fontFamily:"'Google Sans Flex', sans-serif"}}>{cur.tag}</span>}
        </h1>
        {cur.sub&&<p style={{fontSize:13,color:'#625D59',marginBottom:16}}>{cur.sub}</p>}
        {cur.why&&<div style={{background:`${bpMeta.color}0e`,borderLeft:`2px solid ${bpMeta.color}`,padding:'10px 14px',marginBottom:22,fontSize:13,lineHeight:1.65,color:'#252630'}}>
          <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#A77518',display:'block',marginBottom:4}}>Why it matters</span>
          {cur.why}
        </div>}
        {sectionAIPlan(cur,bpKey)?.kind==='faq'&&<div className="tpc-note">Start by adding any questions and answers you already have in the fields below. Then open the optional AI prompt. It will use your existing FAQs and suggest additional questions without repeating them. Use Add another to include the questions you choose, up to the limit shown in this section.</div>}
        {sectionAIPlan(cur,bpKey)?.kind==='reviews'&&<div className="tpc-note">Enter your genuine customer reviews below first. The optional AI prompt can help refine their wording for clarity, not create new reviews. Get the reviewer's approval for substantive edits before publishing.</div>}
        {/^isvc[123]$/.test(cur.id)&&faqField(cur)&&<div className="tpc-note">If you already have questions about this particular service, enter them before copying the optional prompt. Use the service-specific FAQ suggestions only if they are accurate and relevant.</div>}
        {sectionAIPlan(cur,bpKey)?.kind==='story'&&<div className="tpc-note">Write a few rough notes about how you started, what drew you to the work, and why you do it. The optional AI prompt can help shape your own story into finished copy.</div>}
        {promptText&&<div style={{marginTop:4}}>
          <div style={{fontSize:13,marginBottom:9,color:'#625D59'}}>Optional: copy this section's prompt into the AI conversation where you shared your Business Learning Prompt. Review the output and paste your chosen wording into the fields below, or fill them in yourself.</div><button className="ai-btn" onClick={()=>setAi(!ai)} style={{background:'none',border:'1px solid rgba(37,38,48,0.12)',borderRadius:9999,padding:'6px 12px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,letterSpacing:'0.06em',textTransform:'uppercase',color:'#625D59',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:5,transition:'all 0.15s'}}>
            ✦ {aiPlan?.kind==='reviews'?'Help me refine my reviews':aiPlan?.kind==='faq'?'Help me develop my FAQ':aiPlan?.kind==='story'?'Help me tell my story':'Help me write this section'} {ai?'↑':'↓'}
          </button>
          {ai&&<div style={{background:'#252630',borderRadius:20,padding:14,marginTop:9}}>
            <div style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:9,letterSpacing:'0.1em',textTransform:'uppercase',color:'#D6A03B',marginBottom:7}}>Copy into the same AI conversation as your business learning prompt</div>
            <button onClick={()=>navigator.clipboard?.writeText(promptText)} style={{background:bpMeta.color,color:'#fff',border:0,borderRadius:9999,padding:'8px 14px',cursor:'pointer',marginBottom:10}}>Copy section prompt</button>
            <div style={{fontSize:12,color:'rgba(255,255,255,0.75)',lineHeight:1.75,whiteSpace:'pre-wrap'}}>{promptText}</div>
          </div>}
        </div>}
        {cur.fields.map(f=><div key={f.id} style={{marginBottom:20}}>
          <div style={{fontSize:13,fontWeight:500,color:'#252630',marginBottom:4,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span>{f.label}</span>
            {f.guidance&&(f.type==='text'||f.type==='sel'||f.type==='checks')&&<span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'#625D59'}}>{f.guidance}</span>}
          </div>
          <Field f={f} val={get(cur.id,f.id,f.type==='checks'||f.type==='cards'||f.type==='rep'?[]:'')} onChange={v=>setField(cur.id,f.id,v)} driveUrl={driveUrl} bpColor={bpMeta.color}/>
        </div>)}
        {error&&<div style={{marginTop:16,padding:'10px 14px',background:'rgba(6,35,114,0.06)',borderLeft:'2px solid #062372',borderRadius:12,fontSize:13,color:'#062372'}}>{error}</div>}
      </div>
    </div>
    <div className="tpc-intake-footer" style={{minHeight:isMobile?72:60,background:isMobile?'#252630':'#fff',borderTop:'1px solid rgba(37,38,48,0.12)',display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,padding:isMobile?'10px 16px':'0 34px',flexShrink:0,position:'relative',zIndex:10}}>
      <button onClick={back} disabled={step===0||submitting} style={{background:'none',color:isMobile?'#fff':'#252630',border:isMobile?'1px solid rgba(255,255,255,0.75)':'1px solid rgba(37,38,48,0.12)',borderRadius:9999,padding:isMobile?'12px 18px':'8px 20px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:isMobile?13:13.5,cursor:step===0?'not-allowed':'pointer',opacity:step===0?0.35:1}}>← Back</button>
      {!isMobile&&<span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'#625D59'}}>{cur.page.name}</span>}
      {step<total-1
        ?<button onClick={next} style={{background:bpMeta.color,color:'#fff',border:'none',borderRadius:9999,padding:isMobile?'12px 18px':'8px 20px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:isMobile?13:13.5,fontWeight:500,cursor:'pointer'}}>Next →</button>
        :<button onClick={handleSubmit} disabled={submitting} style={{background:submitting?'#625D59':bpMeta.color,color:'#fff',border:'none',borderRadius:9999,padding:isMobile?'12px 16px':'8px 20px',fontFamily:"'Google Sans Flex', sans-serif",fontSize:isMobile?12.5:13.5,fontWeight:500,cursor:submitting?'not-allowed':'pointer',transition:'background 0.2s'}}>
          {submitting?'Sending…':'Submit content ✓'}
        </button>}
    </div>
  </>;
}

/* ─── App Shell ──────────────────────────────────────────── */
export default function App(){
  const[screen,setScreen]=useState('landing');
  const[profile,setProfile]=useState({});
  const[details,setDetails]=useState({});
  const[design,setDesign]=useState(()=>({...ColorStudioModule.initial}));
  const[designFromIntake,setDesignFromIntake]=useState(false);
  // Keep content answers and current section alive when navigating to profile, details or design.
  const[step,setStep]=useState(0);
  const[data,setData]=useState({});
  const[done,setDone]=useState(new Set());
  const driveUrl=getParam('drive');
  const bpKey=getParam('blueprint')||'quote';
  const tier=getParam('tier')||'emerge';
  const bpMeta=BP_META[bpKey]||BP_META.quote;
  const pages=getBlueprintPages(bpKey,tier);

  useEffect(()=>{
    let viewport=document.querySelector('meta[name="viewport"]');
    if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';document.head.appendChild(viewport);}
    viewport.setAttribute('content','width=device-width, initial-scale=1');
    document.documentElement.style.setProperty('--bp-color',bpMeta.color);
  },[]);

  const Header=()=><div style={{height:50,background:'#252630',display:'flex',alignItems:'center',gap:12,padding:'0 20px',flexShrink:0}}>
    <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:14,fontWeight:400,color:'white',letterSpacing:'0.02em'}}>The Blueprint System</span>
    <span style={{fontFamily:"'Google Sans Flex', sans-serif",fontSize:10,color:'rgba(255,255,255,0.9)',background:'rgba(255,255,255,0.12)',padding:'3px 8px',borderRadius:12,letterSpacing:'0.04em',textTransform:'uppercase'}}>{bpMeta.name.replace(' Blueprint','')} · {bpMeta.name==='Speaker Blueprint'?'One-Page':(tier==='elevate'?'Elevate':'Emerge')}</span>
  </div>;

  if(screen==='generator')return<><style>{FONTS+INTAKE_CSS}</style><LinkGenerator onBack={()=>setScreen('landing')}/></>;

  return<>
    <style>{FONTS+INTAKE_CSS}</style>
    <div className="tpc-app-root" style={{height:'100dvh',minHeight:0,display:'flex',flexDirection:'column'}}>
      {screen==='landing'&&<LandingPage onStart={()=>setScreen('profile')} driveUrl={driveUrl} bpMeta={bpMeta} tier={tier} onGenerator={()=>setScreen('generator')}/>}
      {screen==='profile'&&<><Header/><div style={{flex:1,overflowY:'auto'}}><ProfileStep profile={profile} setProfile={setProfile} onNext={()=>setScreen(ACTIVE_BLUEPRINTS.includes(bpKey)?'details':'learning')} bpMeta={bpMeta}/></div></>}
      {screen==='details'&&<><Header/><BusinessDetailsStep details={details} setDetails={setDetails} bpKey={bpKey} onBack={()=>setScreen('profile')} onNext={()=>setScreen('learning')}/></>}
      {screen==='learning'&&<><Header/><LearningStep profile={profile} details={details} bpKey={bpKey} tier={tier} bpMeta={bpMeta} onBack={()=>setScreen(ACTIVE_BLUEPRINTS.includes(bpKey)?'details':'profile')} onNext={()=>{setDesignFromIntake(false);setScreen('design');}}/></>}
      {screen==='design'&&<><Header/><style>{COLOR_STUDIO_CSS}</style><div style={{flex:1,minHeight:0,overflowY:'auto',overflowX:'hidden'}}><ColorStudio value={design} onChange={setDesign} profile={profile} blueprint={bpKey} onNext={()=>setScreen('intake')} onBack={()=>setScreen(designFromIntake?'intake':'learning')}/></div></>}
      {screen==='intake'&&<Intake profile={profile} details={details} driveUrl={driveUrl} bpMeta={bpMeta} pages={pages} bpKey={bpKey} tier={tier} design={design} onGoToProfile={()=>setScreen('profile')} onGoToDetails={()=>setScreen('details')} onGoToLearning={()=>setScreen('learning')} onGoToDesign={()=>{setDesignFromIntake(true);setScreen('design');}} step={step} setStep={setStep} data={data} setData={setData} done={done} setDone={setDone}/>}
    </div>
  </>;
}

export const PHONE = '623-703-6353';
export const PHONE_HREF = 'tel:+16237036353';
export const EMAIL = 'sales@coderelated.com';

export const CITIES = ['Phoenix','Scottsdale','Tempe','Mesa','Chandler','Gilbert','Glendale','Fountain Hills','Cave Creek','Carefree','Prescott','Sedona','Flagstaff','Tucson'];

export type Trade = { id: string; name: string; short: string; query: string; aisle: string; tag: string };
const T = (id: string, name: string, short: string, query: string, aisle: string, tag: string): Trade => ({ id, name, short, query, aisle, tag });

export const AISLES = [
  { id: 'home', code: 'A1', name: 'Home services', note: 'Urgent searches, fast calls.' },
  { id: 'med', code: 'A2', name: 'Medical & care', note: 'Picked on reviews, distance and trust.' },
  { id: 'legal', code: 'A3', name: 'Legal & financial', note: 'One client is worth a lot.' },
  { id: 'local', code: 'A4', name: 'Local & family', note: 'Map, hours, photos, reviews.' },
];

export const TRADES: Trade[] = [
  T('hvac','HVAC & Air Conditioning','HVAC company','ac repair','home','Monsoon & summer peak'),
  T('roof','Roofing Companies','roofer','roof repair','home','Storm season'),
  T('plumb','Plumbing Companies','plumber','plumber','home','24/7 emergencies'),
  T('remodel','Home Remodeling Contractors','remodeler','home remodeling','home','High-ticket jobs'),
  T('elec','Electricians','electrician','electrician','home','Panel & EV installs'),
  T('restore','Water & Fire Damage Restoration','restoration company','water damage restoration','home','Same-hour calls'),
  T('pest','Pest Control Companies','pest control company','pest control','home','Scorpion season'),
  T('pool','Swimming Pool Builders & Services','pool company','pool service','home','Spring rush'),
  T('floor','Flooring & Countertop Companies','flooring company','flooring installation','home','Showroom visits'),
  T('land','Landscaping Companies','landscaper','landscaping','home','Desert landscaping'),
  T('window','Window & Door Replacement','window company','window replacement','home','Energy savings'),
  T('garage','Garage Door Repair & Installation','garage door company','garage door repair','home','Same-day repairs'),
  T('security','Security & Home Automation','security company','home security','home','Smart homes'),
  T('kitchen','Kitchen & Bathroom Remodeling','kitchen remodeler','kitchen remodel','home','Design consults'),
  T('paint','Painting Contractors','painter','house painters','home','Exterior season'),
  T('tree','Tree Removal & Tree Care','tree service','tree removal','home','Storm cleanup'),
  T('lock','Locksmiths','locksmith','locksmith','home','Lockouts, now'),
  T('dent','Dentists & Orthodontists','dentist','dentist','med','New patients'),
  T('medspa','Medical Spas & Aesthetic Clinics','med spa','med spa','med','Botox & fillers'),
  T('plastic','Plastic & Cosmetic Surgeons','plastic surgeon','plastic surgeon','med','Consult bookings'),
  T('chiro','Chiropractors','chiropractor','chiropractor','med','Walk-ins'),
  T('pt','Physical Therapy Clinics','physical therapy clinic','physical therapy','med','Referrals'),
  T('eye','Ophthalmologists & Optometrists','eye doctor','eye doctor','med','Exams & LASIK'),
  T('derm','Dermatology Clinics','dermatologist','dermatologist','med','Sun-belt skin care'),
  T('mental','Mental Health & Counseling','counselor','therapist','med','Private & trusted'),
  T('rehab','Addiction Treatment Centers','treatment center','addiction treatment','med','Admissions'),
  T('homecare','Home Health Care Agencies','home care agency','home health care','med','Family decisions'),
  T('senior','Assisted Living & Senior Care','senior living community','assisted living','med','Tours booked'),
  T('vet','Veterinary Clinics','vet clinic','vet','med','Pet emergencies'),
  T('law','Attorneys & Law Firms','law firm','lawyer','legal','High-value cases'),
  T('mort','Mortgage Brokers','mortgage broker','mortgage broker','legal','Rate shoppers'),
  T('tax','Accounting & Tax Preparation','tax preparer','tax preparer','legal','Tax season'),
  T('rest','Restaurants','restaurant','restaurants','local','Tonight’s tables'),
  T('auto','Auto Repair & Collision Centers','auto shop','auto repair','local','Directions asked'),
  T('school','Private Schools & Childcare','school','private school','local','Tours & enrolments'),
];

export type Mod = { id: string; pkg: string; name: string; line: string; aisle: '<' | '/' | '>'; price?: string; spec: string[] };
export const MODULES: Mod[] = [
  { id:'gbp', pkg:'@coderelated/google-profile', name:'Google Business Profile', line:'Your free Google listing, set up the right way and kept fresh.', aisle:'<', spec:['Categories & services','Photos & posts','Q&A seeded'] },
  { id:'city', pkg:'@coderelated/city-pages', name:'City pages', line:'A page for each Arizona city you serve, so you show up there.', aisle:'<', spec:['One page per city','Local proof','Internal links'] },
  { id:'tech', pkg:'@coderelated/site-fixes', name:'Website fixes for Google', line:'We fix what stops Google from reading your site.', aisle:'<', spec:['Crawl & index','Schema markup','Broken links'] },
  { id:'ai', pkg:'@coderelated/ai-search', name:'AI search', line:'Ready for the new AI answers in Google.', aisle:'<', spec:['Entity data','FAQ answers','Citations'] },
  { id:'migrate', pkg:'@coderelated/safe-redesign', name:'Safe redesigns', line:'A new website without losing your rankings.', aisle:'<', spec:['URL mapping','Redirects','Launch watch'] },
  { id:'speed', pkg:'@coderelated/speed', name:'Speed', line:'Pages that open in a blink.', aisle:'/', spec:['Core Web Vitals','Image pipeline','Caching'] },
  { id:'mobile', pkg:'@coderelated/phone-first', name:'Phone first', line:'Easy to use on any phone.', aisle:'/', spec:['Thumb-zone CTAs','Tap-to-call','Fast forms'] },
  { id:'ada', pkg:'@coderelated/accessibility', name:'Accessibility (ADA)', line:'Usable for every customer.', aisle:'/', spec:['WCAG checks','Contrast','Screen readers'] },
  { id:'ssl', pkg:'@coderelated/security', name:'Security (SSL)', line:'Safe and trusted, always on.', aisle:'/', spec:['SSL','Updates','Backups'] },
  { id:'cro', pkg:'@coderelated/better-pages', name:'Better pages', line:'Clear buttons and forms, so more visitors reach out.', aisle:'>', spec:['A/B tests','Offer clarity','Trust blocks'] },
  { id:'track', pkg:'@coderelated/call-tracking', name:'Call & form tracking', line:'See which search brought each lead.', aisle:'>', spec:['Call numbers','Form source','Monthly report'] },
  { id:'crm', pkg:'@coderelated/crm-connect', name:'Tool connections', line:'Leads go straight into your CRM or booking tool.', aisle:'>', spec:['CRM sync','Booking tools','Alerts'] },
];

export const PLANS = {
  local: [
    { name:'Basic', price:875, sub:'One location entering the map pack.', kw:'5 target keywords', items:['5 target keywords','5% more calls, directions and clicks','4 keywords guaranteed in the top 10','Google Business Profile optimization','Monthly benchmark report'] },
    { name:'Standard', price:1050, pop:true, sub:'Built to cover your whole service area.', kw:'50 target keywords', items:['50 target keywords','15% more calls, directions and clicks','25 keywords guaranteed in the top 10','Directory listings and duplicate cleanup','Review monitoring and alerts'] },
    { name:'Premium', price:1350, sub:'For competitive markets and multiple services.', kw:'70 target keywords', items:['70 target keywords','25% more calls, directions and clicks','50 keywords guaranteed in the top 10','20 keywords guaranteed in the 3-pack','Contextual backlinks, reputation audit'] },
  ],
  seo: [
    { name:'Basic', price:3000, sub:'A foundation of content and links.', kw:'500 words / month', items:['1 guest post','25 do-follow + 10 no-follow blog links','10 directory links','500 words of content','Monthly reporting, FAQ schema and A/B testing'] },
    { name:'Standard', price:5000, pop:true, sub:'Growth for competitive keywords.', kw:'2,000 words / month', items:['5 guest posts + 10 contextual links','75 do-follow + 50 no-follow blog links','25 directory links, 2 press releases','2,000 words of content','FAQ schema, A/B and user testing'] },
    { name:'Premium', price:7500, sub:'Full-scale authority and conversion work.', kw:'5,000 words / month', items:['10 guest posts + 25 contextual links','150 do-follow + 100 no-follow blog links','50 directory links, 5 press releases','5,000 words of content','Conversion design changes, screen recordings'] },
  ],
};

export const FAQ = [
  { c:'Results', q:'How long until I see rankings?', a:'On our Local SEO plans, rankings typically start to appear within 2 to 4 months. Organic SEO depends on your market and competition, and we share a realistic forecast after the audit.' },
  { c:'Results', q:'Can you guarantee the #1 spot?', a:'No honest agency can. What each plan does guarantee, such as a number of keywords in the top 10, is spelled out and backed by our money-back guarantee.' },
  { c:'Pricing', q:'How much does Local SEO cost?', a:'Local SEO plans start at $875 a month (Basic), with Standard at $1,050 and Premium at $1,350. Organic SEO starts at $3,000 a month. Web work is quoted per project.' },
  { c:'Pricing', q:'Is there a long-term contract?', a:'No. Every plan is month to month and you can cancel anytime.' },
  { c:'Pricing', q:'What if I am not happy with the results?', a:'Our plans come with a no-hassle money-back guarantee tied to what the plan promises. We walk you through the exact terms before you start.' },
  { c:'Process', q:'Who does the work?', a:'Our own team. We do not outsource. You get one account manager and a client dashboard.' },
  { c:'Process', q:'How will I know what you are doing?', a:'You get monthly reports on rankings, calls and leads, a dashboard you can check anytime, and one person to talk to.' },
  { c:'Process', q:'What are your hours?', a:'Monday to Friday, 9:00 am to 4:30 pm Arizona time. Call 623-703-6353 or send the form anytime; after hours we call back the next business morning.' },
  { c:'Process', q:'Do you also build websites?', a:'Yes. Fast, mobile-first, accessible websites with SEO built in, so the traffic we bring turns into calls and leads.' },
  { c:'Arizona', q:'Which Arizona cities do you serve?', a:'Phoenix, Scottsdale, Tempe, Glendale, Mesa, Chandler, Gilbert, Fountain Hills, Cave Creek, Carefree, Flagstaff, Sedona, Prescott and Tucson.' },
  { c:'Arizona', q:'Do you work with businesses outside Arizona?', a:'No. We work only with Arizona businesses, so every page, profile and campaign we build is about Arizona customers.' },
];

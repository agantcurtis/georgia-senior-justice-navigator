'use strict';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const counties = `Appling,Atkinson,Bacon,Baker,Baldwin,Banks,Barrow,Bartow,Ben Hill,Berrien,Bibb,Bleckley,Brantley,Brooks,Bryan,Bulloch,Burke,Butts,Calhoun,Camden,Candler,Carroll,Catoosa,Charlton,Chatham,Chattahoochee,Chattooga,Cherokee,Clarke,Clay,Clayton,Clinch,Cobb,Coffee,Colquitt,Columbia,Cook,Coweta,Crawford,Crisp,Dade,Dawson,Decatur,DeKalb,Dodge,Dooly,Dougherty,Douglas,Early,Echols,Effingham,Elbert,Emanuel,Evans,Fannin,Fayette,Floyd,Forsyth,Franklin,Fulton,Gilmer,Glascock,Glynn,Gordon,Grady,Greene,Gwinnett,Habersham,Hall,Hancock,Haralson,Harris,Hart,Heard,Henry,Houston,Irwin,Jackson,Jasper,Jeff Davis,Jefferson,Jenkins,Johnson,Jones,Lamar,Lanier,Laurens,Lee,Liberty,Lincoln,Long,Lowndes,Lumpkin,Macon,Madison,Marion,McDuffie,McIntosh,Meriwether,Miller,Mitchell,Monroe,Montgomery,Morgan,Murray,Muscogee,Newton,Oconee,Oglethorpe,Paulding,Peach,Pickens,Pierce,Pike,Polk,Pulaski,Putnam,Quitman,Rabun,Randolph,Richmond,Rockdale,Schley,Screven,Seminole,Spalding,Stephens,Stewart,Sumter,Talbot,Taliaferro,Tattnall,Taylor,Telfair,Terrell,Thomas,Tift,Toombs,Towns,Treutlen,Troup,Turner,Twiggs,Union,Upson,Walker,Walton,Ware,Warren,Washington,Wayne,Webster,Wheeler,White,Whitfield,Wilcox,Wilkes,Wilkinson,Worth`.split(',');

const resources = [
  {tag:'AGING & LOCAL SERVICES', title:'Georgia Aging and Disability Resource Connection', description:'Connect with your local aging network for information about services, support at home, and help navigating options.', types:['aging','transportation','benefits'], phone:'1-866-552-4464', href:'https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance', link:'Find local assistance'},
  {tag:'TRANSPORTATION & ACCESS', title:'Ask about transportation and remote services', description:'Contact Georgia Aging to ask about local transportation, eligibility, phone appointments, and help accessing services. Options vary by county.', types:['transportation','aging'], phone:'1-866-552-4464', href:'https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance', link:'Find your local agency'},
  {tag:'LEGAL HELP', title:'Georgia Legal Aid', description:'Find legal assistance and learn how to apply. Eligibility and service areas vary; the directory can help you find an organization.', types:['legal'], phone:'404-389-9992', phoneLabel:'Georgia Senior Legal Aid: 404-389-9992', href:'https://www.georgialegalaid.org/find-legal-help', link:'Find legal help'},
  {tag:'BENEFITS & INTAKE', title:'Georgia Division of Aging Services', description:'Get information about aging services, benefits counseling, and community support. Ask what documents are needed and whether help gathering them is available.', types:['benefits','aging'], phone:'1-866-552-4464', href:'https://aging.georgia.gov/', link:'Explore aging services'},
  {tag:'SAFETY & REPORTING', title:'Report suspected elder abuse', description:'For an older adult living in the community, contact Adult Protective Services. Different reporting options apply to long-term care facilities.', types:['safety'], phone:'1-866-552-4464', phoneLabel:'1-866-552-4464, option 3', href:'https://georgia.gov/report-elder-abuse', link:'View reporting options'}
];

const localAgencies = {
  Fulton: {title:'Atlanta Regional Area Agency on Aging', phone:'404-463-3333'},
  Cobb: {title:'Atlanta Regional Area Agency on Aging', phone:'404-463-3333'},
  Chatham: {title:'Coastal Georgia Area Agency on Aging', phone:'800-580-6860'},
  Bibb: {title:'Middle Georgia Area Agency on Aging', phone:'888-548-1456'}
};

const cases = [
  {id:'GSJN-1001', county:'Fulton', need:'Benefits & documents', status:'Open'},
  {id:'GSJN-1002', county:'Bibb', need:'Financial safety', status:'In progress'},
  {id:'GSJN-1003', county:'Chatham', need:'Transportation', status:'Follow-up'},
  {id:'GSJN-1004', county:'Cobb', need:'Legal assistance', status:'Open'}
];

// Each fictional aggregate represents one county and support area.
const dashboardData = [
  {county:'Fulton', type:'Legal', people:32, referrals:25, completed:18, pending:5, followup:2},
  {county:'Fulton', type:'Benefits', people:24, referrals:20, completed:14, pending:4, followup:2},
  {county:'Fulton', type:'Transportation', people:16, referrals:15, completed:11, pending:3, followup:1},
  {county:'Fulton', type:'Safety', people:8, referrals:7, completed:4, pending:2, followup:1},
  {county:'Cobb', type:'Legal', people:18, referrals:14, completed:10, pending:3, followup:1},
  {county:'Cobb', type:'Benefits', people:15, referrals:12, completed:8, pending:3, followup:1},
  {county:'Cobb', type:'Transportation', people:13, referrals:11, completed:7, pending:3, followup:1},
  {county:'Cobb', type:'Safety', people:6, referrals:5, completed:3, pending:1, followup:1},
  {county:'Chatham', type:'Legal', people:12, referrals:10, completed:7, pending:2, followup:1},
  {county:'Chatham', type:'Benefits', people:14, referrals:12, completed:8, pending:3, followup:1},
  {county:'Chatham', type:'Transportation', people:17, referrals:15, completed:10, pending:4, followup:1},
  {county:'Chatham', type:'Safety', people:5, referrals:4, completed:2, pending:1, followup:1},
  {county:'Bibb', type:'Legal', people:10, referrals:8, completed:5, pending:2, followup:1},
  {county:'Bibb', type:'Benefits', people:12, referrals:10, completed:7, pending:2, followup:1},
  {county:'Bibb', type:'Transportation', people:13, referrals:11, completed:7, pending:3, followup:1},
  {county:'Bibb', type:'Safety', people:7, referrals:6, completed:4, pending:1, followup:1}
];

function showPage() {
  const requested = location.hash.slice(1) || 'home';
  const page = document.getElementById(requested);
  const valid = page && page.classList.contains('page');
  const id = valid ? requested : 'home';
  $$('.page').forEach((section) => { section.hidden = section.id !== id; });
  $$('.navigation a').forEach((link) => {
    const active = link.dataset.page === id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = id === 'home' ? 'Georgia Senior Justice Navigator' : `${document.querySelector(`#${id} h1`).textContent} | Georgia Senior Justice Navigator`;
}

window.addEventListener('hashchange', () => {
  showPage();
  $('#main').focus({preventScroll:true});
  window.scrollTo(0, 0);
});
showPage();
$('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  $('#main').focus();
});

function announce(message) { $('#announcements').textContent = message; }
function toggleSetting(button, className) {
  const target = className === 'large-text' ? document.documentElement : document.body;
  const enabled = target.classList.toggle(className);
  button.setAttribute('aria-pressed', String(enabled));
  announce(`${button.title}: ${enabled ? 'on' : 'off'}.`);
}
$('#text-size').addEventListener('click', (event) => toggleSetting(event.currentTarget, 'large-text'));
$('#contrast').addEventListener('click', (event) => toggleSetting(event.currentTarget, 'high-contrast'));
$('#read-page').addEventListener('click', () => {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    announce('Text-to-speech is not available in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  const visiblePage = $('.page:not([hidden])');
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(visiblePage.innerText));
  announce('Reading the current page aloud.');
});
$('#stop-reading').addEventListener('click', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  announce('Reading stopped.');
});

const countySelect = $('#county');
countySelect.add(new Option('Choose a county', ''));
counties.forEach((county) => countySelect.add(new Option(county, county)));

function renderResources() {
  const county = countySelect.value;
  const type = $('#resource-type').value;
  const matching = resources.filter((resource) => type === 'all' || resource.types.includes(type));
  const agency = localAgencies[county];
  if (agency && ['all','aging','transportation','benefits'].includes(type)) {
    matching.unshift({
      tag:'LOCAL AGING NETWORK', title:agency.title,
      description:`Connect with the Area Agency on Aging serving ${county} County to ask about local services and eligibility.`,
      phone:agency.phone, href:'https://aging.georgia.gov/programs-and-services/adrc/find-local-assistance', link:'View Georgia local assistance directory'
    });
  }
  $('#resource-title').textContent = county ? `Starting points for ${county} County` : 'Statewide starting points';
  $('#resource-count').textContent = `${matching.length} RESOURCES`;
  const results = $('#resource-results');
  results.replaceChildren();
  matching.forEach((resource) => {
    const article = document.createElement('article');
    article.className = 'panel resource-card';
    const tag = document.createElement('span');
    tag.className = 'resource-tag';
    tag.textContent = resource.tag;
    const title = document.createElement('h3');
    title.textContent = resource.title;
    const description = document.createElement('p');
    description.textContent = resource.description;
    const actions = document.createElement('div');
    actions.className = 'resource-actions';
    const phone = document.createElement('a');
    phone.href = `tel:${resource.phone.replaceAll('-', '')}`;
    phone.textContent = `Call ${resource.phoneLabel || resource.phone}`;
    const link = document.createElement('a');
    link.href = resource.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = `${resource.link} ↗`;
    actions.append(phone, link);
    article.append(tag, title, description, actions);
    results.append(article);
  });
}
countySelect.addEventListener('change', renderResources);
$('#resource-type').addEventListener('change', renderResources);
renderResources();

const chatTopics = {
  transportation: {
    pattern:/\b(transport\w*|rides?|bus|travel|car|appointments?)\b/,
    response:'Getting to an appointment can be difficult. Georgia Aging can help you explore transportation options in your county. Availability and eligibility vary.',
    questions:'When you call, ask what rides are available in your county, who is eligible, how far ahead to schedule, and whether a phone or virtual appointment is possible.',
    phone:'1-866-552-4464'
  },
  legal: {
    pattern:/\b(lawyers?|legal|law|court|eviction|attorneys?)\b/,
    response:'Georgia Legal Aid can help you find legal assistance. Georgia Senior Legal Aid is a starting point for people age 60 or older; eligibility and services vary.',
    questions:'When you call, ask about eligibility, deadlines, what documents to have ready, and whether you can speak with someone by phone.',
    phone:'404-389-9992'
  },
  benefits: {
    pattern:/\b(benefits?|medicaid|medicare|food|snap|income|applications?|paperwork|documents?|intake)\b/,
    response:'Georgia Aging can help you explore benefits and connect with local support. You can ask for help with the application process.',
    questions:'When you call, ask which programs may be available, what documents are needed, whether intake can happen by phone, and whether someone can help gather paperwork.',
    phone:'1-866-552-4464'
  },
  safety: {
    pattern:/\b(abus\w*|scam\w*|fraud\w*|stolen|steal\w*|exploit\w*|unsafe|safety|threat\w*|money missing)\b/,
    response:'Your concern deserves attention. For suspected abuse of an older adult living in the community, call Adult Protective Services at 1-866-552-4464 and select option 3. Different reporting options apply to long-term care facilities.',
    questions:'You do not need proof to ask for help. Ask about reporting options and what information might be useful. If someone is in immediate danger, call 911.',
    phone:'1-866-552-4464'
  }
};

const initialPrompts = [
  ['Transportation', 'I need a ride to an appointment'],
  ['Legal help', 'I need help with legal issues'],
  ['Benefits', 'I need help applying for benefits'],
  ['Safety concern', 'I have a safety concern']
];
let currentTopic = null;

function addMessage(who, text, actions = []) {
  const message = document.createElement('div');
  message.className = `message ${who}`;
  const label = document.createElement('span');
  label.className = 'message-label';
  label.textContent = who === 'user' ? 'YOU' : 'NAVIGATOR';
  const content = document.createElement('p');
  content.textContent = text;
  message.append(label, document.createElement('br'), content);
  if (actions.length) {
    const links = document.createElement('div');
    links.className = 'message-actions';
    actions.forEach((action) => {
      const link = document.createElement('a');
      link.href = action.href;
      link.textContent = action.label;
      if (action.resourceType) {
        link.addEventListener('click', () => {
          $('#resource-type').value = action.resourceType;
          renderResources();
        });
      }
      links.append(link);
    });
    message.append(links);
  }
  $('#chat-messages').append(message);
  $('#chat-messages').scrollTop = $('#chat-messages').scrollHeight;
}

function renderPrompts(followUp = false) {
  const container = $('#quick-prompts');
  container.replaceChildren();
  const label = document.createElement('span');
  label.textContent = followUp ? 'CONTINUE OR CHANGE TOPIC' : 'CHOOSE A TOPIC';
  container.append(label);
  const prompts = followUp ? [['What should I ask?', 'What should I ask?'], ...initialPrompts] : initialPrompts;
  prompts.forEach(([title, prompt]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.addEventListener('click', () => sendMessage(prompt));
    container.append(button);
  });
}

function resetChat() {
  currentTopic = null;
  $('#chat-messages').replaceChildren();
  $('#chat-input').value = '';
  addMessage('bot', "Hello! I'm here to help you find a starting point. Choose a topic below or tell me what you're looking for.");
  renderPrompts();
}

function responseFor(text) {
  const value = text.toLowerCase();
  if (/\b(danger|emergency|911|hurt|violence)\b/.test(value)) {
    currentTopic = null;
    return {text:'If someone is in immediate danger, call 911. This demonstration is not monitored and cannot contact emergency services.', actions:[{label:'Call 911', href:'tel:911'}]};
  }
  const topic = Object.keys(chatTopics).find((key) => chatTopics[key].pattern.test(value));
  if (topic) currentTopic = topic;
  const followUp = /\b(what should i ask|what (?:do|can) i ask|questions to ask)\b/.test(value);
  if (topic || (followUp && currentTopic)) {
    const details = chatTopics[currentTopic];
    return {
      text:followUp ? details.questions : details.response,
      actions:[
        {label:`Call ${details.phone}`, href:`tel:${details.phone.replaceAll('-', '')}`},
        {label:'View related resources →', href:'#resources', resourceType:currentTopic},
        ...(currentTopic === 'safety' ? [{label:'Safety check-in →', href:'#assessment'}] : [])
      ]
    };
  }
  return {text:"I'm a scripted demo and may not understand that question. Try a topic below, or call Georgia Aging at 1-866-552-4464 to speak with someone.", actions:[{label:'Call 1-866-552-4464', href:'tel:18665524464'}]};
}

function sendMessage(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  addMessage('user', trimmed);
  const response = responseFor(trimmed);
  addMessage('bot', response.text, response.actions);
  renderPrompts(Boolean(currentTopic));
  $('#chat-input').value = '';
}
$('#chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage($('#chat-input').value);
});
$('#clear-chat').addEventListener('click', () => {
  resetChat();
  $('#chat-input').focus();
});
resetChat();

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceButton = $('#voice-input');
if (!Recognition) {
  voiceButton.disabled = true;
  voiceButton.title = 'Voice input is not supported in this browser';
  $('#voice-status').textContent = 'Voice input is not supported in this browser. You can type your question instead.';
} else {
  const recognition = new Recognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  voiceButton.addEventListener('click', () => {
    try {
      recognition.start();
      voiceButton.disabled = true;
      $('#voice-status').textContent = 'Listening… Your browser may send audio to its speech recognition provider.';
    } catch (error) {
      $('#voice-status').textContent = `Could not start voice input: ${error.message}`;
    }
  });
  recognition.addEventListener('result', (event) => {
    $('#chat-input').value = event.results[0][0].transcript;
    $('#voice-status').textContent = 'Voice input captured. Review your message before sending.';
    $('#chat-input').focus();
  });
  recognition.addEventListener('error', (event) => {
    $('#voice-status').textContent = `Voice input could not be completed (${event.error}). You can type instead.`;
  });
  recognition.addEventListener('end', () => { voiceButton.disabled = false; });
}

const fraudForm = $('#fraud-form');
const fraudResult = $('#fraud-result');
const fraudSigns = {
  pressure: 'Pressure, secrecy, or threats',
  payment: 'A request for a hard-to-recover payment',
  information: 'A request for sensitive account information',
  transaction: 'An unrecognized transaction or account change'
};

fraudForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const answers = new FormData(fraudForm);
  const yes = Object.keys(fraudSigns).filter((key) => answers.get(key) === 'yes');
  const unsure = Object.keys(fraudSigns).filter((key) => answers.get(key) === 'unsure');
  const skipped = Object.keys(fraudSigns).filter((key) => !answers.has(key));
  const summary = yes.length
    ? 'Possible warning signs need attention.'
    : unsure.length || skipped.length
      ? 'There may be more to find out.'
      : 'No warning signs were selected.';
  const actions = [
    'Pause and verify the request independently. Do not use a phone number or link from a suspicious message; contact the organization using a number you know is genuine.',
    ...((answers.get('payment') !== 'no') ? ['If payment was requested or sent, stop before sending more and contact the bank, card issuer, or payment service promptly using its official contact information.'] : []),
    ...((answers.get('information') !== 'no') ? ['If account details or a verification code may have been shared, contact the affected provider using its official contact information and ask how to secure the account.'] : []),
    ...((answers.get('transaction') !== 'no') ? ['If you see an unfamiliar transaction or account change, contact your financial institution promptly using a trusted number and ask about protecting the account.'] : [])
  ];
  fraudResult.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = summary;
  const explanation = document.createElement('p');
  explanation.textContent = 'This demonstration cannot determine whether fraud has occurred or rule it out. You do not need proof to ask for help.';
  fraudResult.append(heading, explanation);
  if (yes.length || unsure.length || skipped.length) {
    const details = document.createElement('p');
    const parts = [];
    if (yes.length) parts.push(`Selected warning signs: ${yes.map((key) => fraudSigns[key]).join('; ')}.`);
    if (unsure.length) parts.push(`Not sure: ${unsure.map((key) => fraudSigns[key]).join('; ')}.`);
    if (skipped.length) parts.push(`${skipped.length} question${skipped.length === 1 ? ' was' : 's were'} skipped.`);
    details.textContent = parts.join(' ');
    fraudResult.append(details);
  }
  const nextHeading = document.createElement('h4');
  nextHeading.textContent = 'Possible next steps';
  const list = document.createElement('ul');
  actions.forEach((action) => {
    const item = document.createElement('li');
    item.textContent = action;
    list.append(item);
  });
  const reporting = document.createElement('li');
  reporting.innerHTML = 'Report a suspected scam to the <a href="https://reportfraud.ftc.gov/" target="_blank" rel="noopener noreferrer">Federal Trade Commission ↗</a>. For suspected exploitation of an older adult, see <a href="https://georgia.gov/report-elder-abuse" target="_blank" rel="noopener noreferrer">Georgia reporting options ↗</a>.';
  list.append(reporting);
  fraudResult.append(nextHeading, list);
  fraudResult.hidden = false;
  fraudResult.focus();
});
fraudForm.addEventListener('change', () => { fraudResult.hidden = true; });
fraudForm.addEventListener('reset', () => {
  fraudResult.hidden = true;
  fraudResult.replaceChildren();
});

$('#assessment-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const hasConcerns = $$('input[name="concern"]:checked').length > 0;
  const result = $('#assessment-result');
  result.innerHTML = `<h3>${hasConcerns ? 'Your concerns deserve attention.' : 'You can still reach out for support.'}</h3>
    <p>This check-in cannot determine whether abuse or fraud has occurred. You do not need a score or proof to ask for help.</p>
    <ul><li>If someone is in immediate danger, call <a href="tel:911">911</a>.</li>
    <li>To report suspected abuse of an older adult living in the community, call <a href="tel:18665524464">1-866-552-4464</a>, then select option 3.</li>
    <li>For suspected abuse in a long-term care facility, call <a href="tel:18008786442">1-800-878-6442</a>.</li>
    <li>Read <a href="https://georgia.gov/report-elder-abuse" target="_blank" rel="noopener noreferrer">Georgia's reporting guidance ↗</a> for more options. Consider talking with someone you trust.</li></ul>`;
  result.hidden = false;
  result.focus();
});

let selectedCase = cases[0];
let nextCaseNumber = 1005;
cases.forEach((item) => {
  item.followup = '';
  item.tasks = [];
  item.referrals = [];
});

$('#case-county').add(new Option('Choose a county', ''));
counties.forEach((county) => $('#case-county').add(new Option(county, county)));

function renderCases() {
  const filter = $('#case-filter').value;
  const search = $('#case-search').value.trim().toLowerCase();
  const matching = cases.filter((item) =>
    (filter === 'all' || item.status === filter) &&
    `${item.id} ${item.county}`.toLowerCase().includes(search)
  );
  const rows = $('#case-rows');
  rows.replaceChildren();
  $('#case-count').textContent = `${matching.length} OF ${cases.length} CASES`;
  $('#case-empty').hidden = matching.length > 0;
  matching.forEach((item) => {
    const row = document.createElement('tr');
    const caseCell = document.createElement('td');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'case-select';
    button.textContent = item.id;
    button.setAttribute('aria-pressed', String(item === selectedCase));
    button.setAttribute('aria-label', `${item.id}, ${item.county}: select case`);
    button.addEventListener('click', () => {
      selectedCase = item;
      clearWorkspaceFeedback();
      renderCases();
      renderCaseDetail();
      $('#case-detail-title').focus();
    });
    caseCell.append(button);
    row.append(caseCell);
    [item.county, item.need, item.status].forEach((value, index) => {
      const cell = document.createElement('td');
      if (index === 2) {
        const status = document.createElement('span');
        status.className = 'case-status';
        status.textContent = value;
        cell.append(status);
      } else cell.textContent = value;
      row.append(cell);
    });
    rows.append(row);
  });
}

function clearWorkspaceFeedback() {
  $('#case-feedback').textContent = '';
  $('#case-update-feedback').textContent = '';
  $('#referral-feedback').textContent = '';
}

function renderCaseDetail() {
  $('#case-detail-title').textContent = selectedCase.id;
  $('#case-detail-summary').textContent = `${selectedCase.county} County · ${selectedCase.need}`;
  $('#case-status').value = selectedCase.status;
  $('#case-followup').value = selectedCase.followup;
  renderTasks();
  renderReferrals();
}

function renderTasks() {
  const list = $('#task-list');
  list.replaceChildren();
  if (!selectedCase.tasks.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No sample tasks yet.';
    list.append(empty);
    return;
  }
  selectedCase.tasks.forEach((task) => {
    const label = document.createElement('label');
    label.className = 'task-item';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      announce(`${task.name} marked ${task.done ? 'complete' : 'not complete'}.`);
    });
    label.append(checkbox, document.createTextNode(task.name));
    list.append(label);
  });
}

function renderReferrals() {
  const list = $('#referral-list');
  list.replaceChildren();
  if (!selectedCase.referrals.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No sample referrals yet.';
    list.append(empty);
    return;
  }
  selectedCase.referrals.forEach((referral, index) => {
    const item = document.createElement('div');
    item.className = 'referral-item';
    const description = document.createElement('strong');
    description.textContent = `${referral.service} · ${referral.method}`;
    const label = document.createElement('label');
    label.textContent = 'Sample progress';
    const select = document.createElement('select');
    select.setAttribute('aria-label', `Progress for ${referral.service} referral ${index + 1}`);
    ['Planned (not sent)', 'Follow-up needed', 'Completed'].forEach((status) => select.add(new Option(status, status)));
    select.value = referral.status;
    select.addEventListener('change', () => {
      referral.status = select.value;
      announce(`Sample referral marked ${select.value}. No referral was sent.`);
    });
    label.append(select);
    item.append(description, label);
    list.append(item);
  });
}

$('#case-filter').addEventListener('change', renderCases);
$('#case-search').addEventListener('input', renderCases);
$('#case-form').addEventListener('submit', (event) => {
  event.preventDefault();
  selectedCase = {
    id:`GSJN-${nextCaseNumber++}`, county:$('#case-county').value, need:$('#case-need').value,
    status:'Open', followup:'', tasks:[], referrals:[]
  };
  cases.push(selectedCase);
  $('#case-filter').value = 'all';
  $('#case-search').value = '';
  event.currentTarget.reset();
  clearWorkspaceFeedback();
  renderCases();
  renderCaseDetail();
  $('#case-feedback').textContent = `${selectedCase.id} added and selected.`;
});
$('#case-update-form').addEventListener('submit', (event) => {
  event.preventDefault();
  selectedCase.status = $('#case-status').value;
  selectedCase.followup = $('#case-followup').value;
  renderCases();
  $('#case-update-feedback').textContent = `Progress saved for ${selectedCase.id} for this session.`;
});
$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  selectedCase.tasks.push({name:$('#task-type').value, done:false});
  renderTasks();
  announce(`Sample task added to ${selectedCase.id}.`);
});
$('#referral-form').addEventListener('submit', (event) => {
  event.preventDefault();
  selectedCase.referrals.unshift({
    service:$('#referral-service').value, method:$('#referral-method').value, status:'Planned (not sent)'
  });
  renderReferrals();
  $('#referral-feedback').textContent = `Sample referral added to ${selectedCase.id}. No referral was sent.`;
});
renderCases();
renderCaseDetail();

function sum(records, key) { return records.reduce((total, record) => total + record[key], 0); }
function renderBars(target, labels, records, key, group) {
  const values = labels.map((label) => ({label, value:sum(records.filter((record) => record[group] === label), key)}));
  const max = Math.max(1, ...values.map((entry) => entry.value));
  const container = $(target);
  container.replaceChildren();
  values.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const label = document.createElement('span');
    label.textContent = entry.label;
    const track = document.createElement('div');
    track.className = 'bar-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${entry.value / max * 100}%`;
    track.append(fill);
    const value = document.createElement('span');
    value.className = 'bar-value';
    value.textContent = entry.value;
    row.append(label, track, value);
    container.append(row);
  });
}
function renderDashboard() {
  const county = $('#dashboard-county').value;
  const type = $('#dashboard-type').value;
  const records = dashboardData.filter((record) => (county === 'all' || record.county === county) && (type === 'all' || record.type === type));
  const people = sum(records, 'people');
  const referrals = sum(records, 'referrals');
  const completed = sum(records, 'completed');
  const metrics = [
    ['People reached', people, 'Fictional individuals'],
    ['Referrals planned', referrals, 'Across selected records'],
    ['Connections completed', completed, 'Fictional referrals'],
    ['Completion rate', referrals ? `${Math.round(completed / referrals * 100)}%` : '—', 'Completed / planned']
  ];
  const container = $('#dashboard-metrics');
  container.replaceChildren();
  metrics.forEach(([label, value, note]) => {
    const card = document.createElement('div');
    card.className = 'panel metric';
    const title = document.createElement('span');
    title.textContent = label;
    const number = document.createElement('strong');
    number.textContent = value;
    const detail = document.createElement('small');
    detail.textContent = note;
    card.append(title, number, detail);
    container.append(card);
  });
  renderBars('#needs-chart', ['Legal','Benefits','Transportation','Safety'], records, 'people', 'type');
  renderBars('#county-chart', ['Fulton','Cobb','Chatham','Bibb'], records, 'people', 'county');
  const progress = $('#referral-chart');
  progress.replaceChildren();
  [['Completed','completed'],['Pending','pending'],['Follow-up needed','followup']].forEach(([label, key]) => {
    const row = document.createElement('div');
    row.className = 'progress-row';
    const name = document.createElement('span');
    const dot = document.createElement('span');
    dot.className = 'progress-dot';
    dot.setAttribute('aria-hidden', 'true');
    name.append(dot, document.createTextNode(label));
    const number = document.createElement('strong');
    number.textContent = sum(records, key);
    row.append(name, number);
    progress.append(row);
  });
}
$('#dashboard-county').addEventListener('change', renderDashboard);
$('#dashboard-type').addEventListener('change', renderDashboard);
renderDashboard();

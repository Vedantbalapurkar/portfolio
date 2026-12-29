// The deeper half of every case study.
//
// part    what Vedant did, taken from the resume
// graph   the system as nodes and wires, same format as blueprints.js
// choices [decision, why, the trade-off]: reasoning that follows from the tools used. Don't add results here.
// hard    the difficult part of this kind of system
// care    where it can go wrong
// status  where it runs. live: true only for something that really is deployed and used
// scale   [more users, when something fails, keeping it accurate]
export const deep = {
  medlearn: {
    status: { text: 'Full platform with two portals', live: false },
    scale: ['Recordings are long, so they belong in a queue. Adding workers clears a backlog without slowing down the portals.', 'Saving the result of each stage means a failed step can run again without starting over.', 'Comparing the generated steps with ones an instructor marked shows whether the splitting is still good.'],
    part: 'I designed and built the platform: the GPT-4o pipeline, the instructor portal and the student portal.',
    graph: {
      nodes: [
        ['video', 0, 1, 'Full recording', 'From an instructor', 'in'], ['asr', 1, 1, 'Transcription', 'Speech to text', 'ai'], ['dia', 2, 1, 'Diarization', 'Who said what', 'ai'], ['llm', 3, 1, 'GPT-4o', 'Splits into steps', 'ai'],
        ['clips', 4, 0, 'Step clips', 'Short videos', 'out'], ['meta', 4, 2, 'Metadata', 'For every step', 'out'], ['portal', 5, 1, 'Student portal', 'Lessons, progress', 'out'],
      ],
      edges: [['video', 'asr'], ['asr', 'dia'], ['dia', 'llm'], ['llm', 'clips'], ['llm', 'meta'], ['clips', 'portal'], ['meta', 'portal']],
    },
    choices: [
      ['Split by what is said, not by time', 'In a teaching video, the narration shows where one step ends and the next begins. Fixed-length cuts would land in the middle of a step.', 'Silent stretches give the model nothing to go on.'],
      ['Label speakers before splitting', 'Knowing who is talking helps separate the teaching from everything else said in the room.', 'A wrong label is passed on to every later stage.'],
      ['One portal for each audience', 'Instructors manage recordings and students follow lessons, so neither works around the other’s tools.', 'Two interfaces to build and keep in step.'],
    ],
    hard: ['Keeping the whole procedure in view', 'A step only makes sense as part of the full operation. The model has to see enough of the transcript to follow the order of events, and each clip still has to make sense alone.'],
    care: ['Medical terms can be misheard', 'Steps done in silence need a person to mark them', 'An instructor should approve what students see'],
  },
  transcriber: {
    status: { text: 'Deployed on premises for client meetings', live: true },
    scale: ['Every meeting is its own stream, so capacity depends on how many streams one machine can carry.', 'If translation falls behind, the original text can still appear on time.', 'Word error rate, checked for each language and accent, shows where the model struggles.'],
    part: 'I built the transcriber: live speech recognition, translation and the on-premises setup.',
    graph: {
      nodes: [
        ['aud', 0, 1, 'Meeting audio', 'Live', 'in'], ['asr', 1.25, 1, 'Whisper Large v3', 'Speech to text', 'ai'], ['txt', 3.1, 0, 'Original text', 'As it was spoken', 'out'],
        ['mt', 2.5, 2, 'MBART-50', 'Translates the text', 'ai'], ['tr', 3.75, 2, 'Translated text', 'Other languages', 'out'], ['scr', 5, 1, 'Participants', 'Read along live', 'human'],
      ],
      edges: [['aud', 'asr'], ['asr', 'txt'], ['asr', 'mt'], ['mt', 'tr'], ['txt', 'scr'], ['tr', 'scr']],
    },
    choices: [
      ['Run everything on premises', 'Client conversations stay on the company’s own machines, and no audio goes to an outside service.', 'Capacity is fixed by that hardware, so every model has to fit it.'],
      ['Two models instead of one', 'Whisper’s built-in translation only goes into English. MBART-50 covers 50 languages, and can be replaced without touching the speech side.', 'A mistake in the transcript is carried into the translation.'],
      ['The large Whisper model', 'Meetings mix accents, languages and poor microphones, which is where a bigger model makes fewer mistakes.', 'It needs more computing power, so low delay is harder to reach.'],
    ],
    hard: ['Live text without the wait', 'Whisper works on 30-second pieces of audio, and a meeting never pauses for it. Short pieces appear quickly but can cut a word in half. Longer ones read better but arrive late.'],
    care: ['People talking over each other', 'Names and in-house terms', 'Weak microphones and echo'],
  },
  shopping: {
    status: { text: 'Full assistant, by text and voice', live: false },
    scale: ['With conversations kept in shared storage, any server can answer the next message. More servers then means room for more shoppers.', 'If one agent is slow, the others can still answer.', 'A fixed set of real shopping questions, run before each release, catches answers that got worse.'],
    part: 'I developed the LangChain agents behind the chat, with voice input, several languages and secure sign-in.',
    graph: {
      nodes: [
        ['text', 0, 0, 'Typed message', 'Several languages', 'in'], ['voice', 0, 2, 'Voice message', 'Turned into text', 'in'], ['route', 1.5, 1, 'Router', 'Picks the agent', 'ai'],
        ['search', 3.2, 0, 'Search agent', 'Finds products', 'ai'], ['rec', 3.2, 1, 'Suggestions agent', 'Personal picks', 'ai'], ['cart', 3.2, 2, 'Cart agent', 'Adds and updates', 'ai'], ['reply', 5, 1, 'One reply', 'Same conversation', 'out'],
      ],
      edges: [['text', 'route'], ['voice', 'route'], ['route', 'search'], ['route', 'rec'], ['route', 'cart'], ['search', 'reply'], ['rec', 'reply'], ['cart', 'reply']],
    },
    choices: [
      ['Several small agents, not one big one', 'Each agent has one job and a short set of tools, so its instructions stay clear and it can be tested alone.', 'Routing becomes critical. A wrong turn there means a wrong answer.'],
      ['Voice becomes text first', 'Speech is converted at the door, so typed and spoken requests follow the same path.', 'A misheard product name affects everything after it.'],
      ['Secure sign-in', 'Carts and recommendations belong to one shopper, so the assistant has to know who is asking.', 'One more step before the shopper gets help.'],
    ],
    hard: ['Knowing what “the blue one” means', 'Shoppers say “add the blue one” and expect to be understood. The agent that handles the cart has to know what the search agent just showed them.'],
    care: ['Prices and stock must come from the store, never from the model', 'Cart changes should be shown back to the shopper', 'Unclear requests need a question, not a guess'],
  },
  instruments: {
    status: { text: 'Deployed on Azure behind an API', live: true },
    scale: ['The API keeps the model apart from the screens, so more copies can run behind one address.', 'A dropped frame does little harm. A frozen count does, so the screen should say when it is out of date.', 'Footage from each new room and camera should be tested before the count is trusted there.'],
    part: 'I fine-tuned the detection model, added transcription with speaker labels, and deployed it on Azure behind an API.',
    graph: {
      nodes: [
        ['vid', 0, 0, 'Surgical video', 'Live', 'in'], ['det', 1.3, 0, 'Detection model', 'Fine-tuned', 'ai'], ['cnt', 2.6, 0, 'Instrument count', 'Updated live', 'tool'],
        ['aud', 0, 2, 'Room audio', 'Live', 'in'], ['asr', 1.3, 2, 'Transcription', 'Speech to text', 'ai'], ['dia', 2.6, 2, 'Diarization', 'Who said what', 'ai'],
        ['api', 3.8, 1, 'API on Azure', 'One endpoint', 'tool'], ['rep', 5, 1, 'Live report', 'Overlays, analytics', 'out'],
      ],
      edges: [['vid', 'det'], ['det', 'cnt'], ['aud', 'asr'], ['asr', 'dia'], ['cnt', 'api'], ['dia', 'api'], ['api', 'rep']],
    },
    choices: [
      ['Start from a pre-trained model', 'It already recognises edges, shapes and objects, so it needs far fewer labelled surgical images than training from nothing.', 'It only learns the instruments it is shown.'],
      ['Put it behind an API', 'Any screen or system can use the detector without running the model itself.', 'Every request has to travel, and that costs time in a live setting.'],
      ['Listen as well as watch', 'Speech adds what the camera can’t show, and speaker labels record who said it.', 'Two live streams have to stay in time with each other.'],
    ],
    hard: ['Counting, not only detecting', 'An instrument can be covered by a hand or moved between frames. The count has to treat it as the same object, or the total jumps from one frame to the next.'],
    care: ['At 80% accuracy, it should support a person’s count, not replace it', 'Instruments that look alike', 'Glare and blocked views'],
  },
  anomaly: {
    status: { text: 'In use for machine maintenance', live: true },
    scale: ['Machines can be scored separately, so the work splits easily as more are added.', 'Silence is a warning too. A machine that stops sending data needs a flag of its own.', 'Tracking how many flags the maintenance team confirms shows when to retune.'],
    part: 'I developed the detection system and the chat interface for asking about the data.',
    graph: {
      nodes: [
        ['data', 0, 1, 'Machine data', 'New readings', 'in'], ['iso', 1.3, 0, 'Isolation Forest', 'Easy to separate?', 'ai'], ['db', 1.3, 2, 'DBSCAN', 'Outside every group?', 'ai'],
        ['flag', 2.6, 1, 'Unusual readings', 'Set aside', 'out'], ['chat', 3.8, 1, 'Chat interface', 'Plain questions', 'ai'], ['team', 5, 1, 'Maintenance', 'Acts early', 'human'],
      ],
      edges: [['data', 'iso'], ['data', 'db'], ['iso', 'flag'], ['db', 'flag'], ['flag', 'chat'], ['chat', 'team']],
    },
    choices: [
      ['Two methods that look differently', 'Isolation Forest finds readings that are easy to separate from the rest. DBSCAN finds the ones outside every dense group. Together they catch more kinds of odd behaviour.', 'Two methods to tune, and they won’t always agree.'],
      ['No labelled failures needed', 'Real breakdowns are rare, so there are few examples to learn from. Both methods look for what stands out from normal instead.', 'They show that something is unusual, not what is wrong.'],
      ['Questions in plain language', 'A maintenance team can ask about a machine directly, without writing a query.', 'An answer is only useful if people can check the readings behind it.'],
    ],
    hard: ['Unusual is not the same as broken', 'A machine that is starting up or changing load can look odd and be perfectly healthy. With too many false alarms people stop looking. With too few, a failure slips through.'],
    care: ['Normal changes over time, so the models need refreshing', 'A faulty sensor looks like a faulty machine', 'A person should confirm before a machine is stopped'],
  },

  // agent and n8n solution designs: choices and scale only, the rest is in blueprints.js
  service: {
    scale: ['Conversation state lives in PostgreSQL, so any server can continue any chat.', 'If a billing system is down, the agent says so and offers a person instead of guessing.', 'Sampled chats are scored, and every routing mistake becomes a test.'],
    choices: [
    ['A supervisor in front', 'One place decides who handles a request, so a new specialist can be added without changing the others.', 'Every message takes one extra model call.'],
    ['Confirm before any change', 'The customer sees exactly what will happen before a plan or a payment changes.', 'One more step in a chat that should be quick.'],
    ['Ask when unsure', 'A short question costs less than sending someone to the wrong specialist.', 'Asked too often, it feels slow.'],
  ] },
  incident: {
    scale: ['Duplicate alerts are merged first, so a large outage starts one investigation and not hundreds.', 'If one agent times out, the others still report, and the engineer sees what is missing.', 'Past incidents are replayed to check that the real cause still ranks near the top.'],
    choices: [
    ['Investigate in parallel', 'Logs, metrics and releases don’t depend on each other, so nothing has to wait.', 'Three agents cost more per alert than one.'],
    ['Read-only until approved', 'An agent that can only look can’t make an outage worse.', 'The fix waits for a person, even when it is obvious.'],
    ['Show the evidence', 'Engineers can check each suggested cause against its source in seconds.', 'Weak evidence can still look convincing in a tidy list.'],
  ] },
  claims: {
    scale: ['Claims wait in a queue, so a storm makes it longer without breaking anything.', 'A check that can’t finish is marked as missing, and never counted as passed.', 'When a handler disagrees with a summary, that case is reviewed.'],
    choices: [
    ['A person decides the payout', 'Someone is accountable for every yes and every no.', 'Speed is limited by how fast people can review.'],
    ['Small claims only', 'Each mistake costs little, and the volume is where the time goes.', 'Larger claims still take the slow route.'],
    ['One agent for each check', 'Policy, weather and fraud checks can be audited one by one.', 'More parts to monitor.'],
  ] },
  support: {
    scale: ['n8n’s queue mode shares the work between several workers.', 'If the model is unavailable, tickets still arrive, just without a label.', 'Edited drafts show which articles or instructions need work.'],
    choices: [
    ['Classify before answering', 'Urgent tickets move ahead before any reply is written.', 'A wrong label sends a ticket down the wrong path.'],
    ['Only approved articles', 'Every reply can be traced to something the team wrote.', 'Gaps in the help centre become gaps in the answers.'],
    ['Approve in Slack', 'Reviewers stay in a tool they already have open.', 'Requests can be missed in a busy channel.'],
  ] },
  invoices: {
    scale: ['Most invoices arrive at month end, so each one runs as its own job.', 'A failed step can be retried safely, because the duplicate check stops a second entry.', 'Fields that people correct by hand show which supplier layouts cause trouble.'],
    choices: [
    ['Rules do the maths', 'A total has one right answer, so code checks it and the model only reads.', 'Every new exception needs its own rule.'],
    ['Compare three documents', 'When the order, the delivery note and the invoice agree, the invoice is very likely right.', 'It only works if orders and deliveries are recorded.'],
    ['Stop before payment', 'Mistakes can be caught while no money has moved.', 'Someone still has to run the payment.'],
  ] },
  leads: {
    scale: ['Leads run in batches, which keeps the workflow inside the limits of each outside service.', 'If the research fails, the lead is still saved, and sales can see it wasn’t scored.', 'Comparing scores with the deals that closed shows whether the scoring is right.'],
    choices: [
    ['Research and scoring kept apart', 'The facts are gathered first, so a score can be checked against them.', 'Two model calls for every lead.'],
    ['Blank beats a guess', 'A missing company size is obvious. An invented one isn’t.', 'Some good leads score low until someone fills the gap.'],
    ['A reason with every score', 'Sales can challenge a reason more easily than a bare number.', 'Someone has to read the reasons and act on them.'],
  ] },
};

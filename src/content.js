// Every fact about Vedant lives here and comes from the resume or from Vedant directly. The agent and n8n case studies are in blueprints.js.
// Edit this file to update the site; no layout code needs to change.

export const person = {
  email: 'vedantbalapurkar1234@gmail.com',
  github: 'https://github.com/Vedantbalapurkar',
  linkedin: 'https://linkedin.com/in/vedant1106',
  resume: './Vedant-Balapurkar-Resume.pdf',
};

// the three results under the opening line
export const proof = [
  ['5,000', 'concurrent chatbot customers'],
  ['35%', 'fewer transcription errors'],
  ['50%', 'less manual monitoring'],
];

// raw input -> what it becomes (the drawings are in focus.js, in the same order)
export const focus = [
  ['Surgical videos', 'Stepwise lessons'],
  ['Live speech', 'Translated transcripts'],
  ['ESG reports', 'Compliance answers'],
  ['Machine readings', 'Anomaly alerts'],
  ['Product images', 'Price comparisons'],
  ['Bank SMS', 'Clean records'],
];

// What Vedant does, as actions. proof = something already delivered; leave it out if there is nothing to point to.
export const expertise = [
  {
    name: 'Architecting scalable RAG pipelines',
    text: 'Retrieval finds the right passage first, so answers come from the source and not from the model’s memory.',
    tech: ['LlamaIndex', 'LangChain', 'Pinecone', 'ChromaDB', 'FAISS'],
  },
  {
    name: 'Deploying chatbots at scale',
    proof: 'Deployed a chatbot for 5,000 concurrent customers.',
    text: 'From the conversation design to the APIs and interface behind it.',
    tech: ['Botpress', 'FastAPI', 'Flask', 'React', 'Streamlit'],
  },
  {
    name: 'Orchestrating multi-agent systems',
    proof: 'Built a store assistant that handles search, recommendations and the cart in one chat.',
    text: 'Agents split up a task, call the right tools and hand work to each other.',
    tech: ['LangGraph', 'CrewAI', 'n8n'],
  },
  {
    name: 'Building real-time speech and vision systems',
    proof: 'Cut live transcription errors by 35%, and reached 80% accuracy detecting surgical instruments.',
    text: 'Fast enough to follow a meeting or an operation while it happens.',
    tech: ['Whisper', 'MBART-50', 'Speaker diarization', 'OpenCV', 'Azure Cognitive Services'],
  },
  {
    name: 'Predicting failures before they happen',
    proof: 'Halved manual machine monitoring, and halved network downtime incidents.',
    text: 'Anomaly detection, forecasting, classification, clustering and recommendation.',
    tech: ['Scikit-learn', 'TensorFlow', 'Keras', 'NLTK'],
  },
  {
    name: 'Taking fine-tuned models to production',
    proof: 'Fine-tuned a detection model and deployed it on Azure behind an API.',
    text: 'Versioned, containerised and automated, so a model keeps working after the demo.',
    tech: ['GPT-4', 'GPT-4o', 'LLaMA', 'Hugging Face', 'ComfyUI', 'Microsoft Azure', 'Docker', 'MLflow', 'DVC', 'GitHub Actions', 'CI/CD'],
  },
];

export const everyday = ['Python', 'SQL', 'C++', 'C', 'MySQL', 'PostgreSQL', 'Jupyter', 'Anaconda', 'Git', 'Linux'];

// fact = a measured result, shown large. Projects without one say what they use instead.
// hue turns the colour of the lens (radians, 0 = blue); accent is the matching text colour, in the dark and the light theme.
export const projects = [
  {
    id: 'medlearn',
    form: 'segments',
    title: 'MedLearn',
    line: 'Turns long surgical videos into short, stepwise lessons.',
    caption: 'One recording, cut into the steps a student needs.',
    uses: 'Built with GPT-4o and speaker diarization.',
    hue: -0.5, accent: ['#86e6e0', '#08635f'],
    overview: 'An AI-powered e-learning platform for surgical training, with one portal for instructors and another for students.',
    problem: 'Surgical procedures are recorded in full, which makes them long and hard to teach from. Instructors needed them as short, structured clips.',
    stages: [
      ['Upload', 'An instructor adds the full procedure video through their portal.'],
      ['Transcribe', 'Speech in the recording is transcribed automatically.'],
      ['Diarize', 'The transcript is separated by speaker.'],
      ['Segment', 'GPT-4o splits the procedure into steps and generates metadata for each.'],
      ['Teach', 'Students follow structured lessons, and the portal tracks their progress.'],
    ],
    features: ['Instructor portal', 'Student portal', 'Stepwise video clips', 'Generated metadata', 'Progress tracking'],
    tech: ['GPT-4o', 'LLM segmentation', 'Automatic transcription', 'Speaker diarization'],
    result: 'Long procedures become structured, short educational clips.',
  },
  {
    id: 'transcriber',
    form: 'wave',
    title: 'Live transcriber',
    line: 'Real-time, multilingual transcription that runs on premises.',
    caption: 'Speech goes in on the left and comes out as lines of text.',
    fact: ['35%', 'fewer transcription errors'],
    hue: 0, accent: ['#9accff', '#1a55bd'],
    overview: 'A low-latency live transcriber for client meetings, with translation built in and everything running on premises.',
    problem: 'Global client meetings needed to be easier to follow across languages while they were still happening.',
    stages: [
      ['Listen', 'Meeting audio comes in live.'],
      ['Transcribe', 'Whisper Large v3 turns the speech into text.'],
      ['Translate', 'MBART-50 translates it into other languages.'],
      ['Read', 'Text reaches participants in real time, with low latency.'],
    ],
    features: ['Real-time output', 'Multilingual translation', 'On-premises deployment', 'Low latency'],
    tech: ['Whisper Large v3', 'MBART-50'],
    result: 'Transcription errors fell by 35%, and global client meetings became more accessible.',
  },
  {
    id: 'shopping',
    form: 'agents',
    title: 'Shopping agents',
    line: 'A team of agents that runs an online store’s chat, by text or voice.',
    caption: 'One chat on top, four specialist agents behind it.',
    uses: 'Built with LangChain and speech recognition.',
    hue: 0.62, accent: ['#c0b2ff', '#5f3cc8'],
    overview: 'An agent-based chatbot for an e-commerce store. Shoppers can search, get recommendations and manage their cart in one conversation.',
    problem: 'The store wanted one assistant to answer questions, suggest the right products and handle the cart.',
    stages: [
      ['Ask', 'Shoppers type or speak, with support for several languages.'],
      ['Route', 'A structured multi-agent workflow in LangChain handles each query.'],
      ['Recommend', 'Product suggestions are personalized to the shopper.'],
      ['Manage cart', 'The assistant searches products and updates the cart in the chat.'],
    ],
    features: ['Product search', 'Cart management', 'Speech recognition', 'Multilingual support', 'Personalized recommendations', 'Secure authentication'],
    tech: ['LangChain', 'Multi-agent workflows', 'Speech recognition'],
    result: 'Built to improve customer engagement and conversion.',
  },
  {
    id: 'instruments',
    form: 'boxes',
    title: 'Surgical instrument detection',
    line: 'Finds and counts instruments during surgery, in real time.',
    caption: 'Scissors, scalpel and forceps, each found and framed.',
    fact: ['80%', 'detection accuracy'],
    hue: -0.95, accent: ['#8eefc4', '#086540'],
    overview: 'A real-time system that detects and counts medical instruments in surgery and transcribes what is said alongside it.',
    problem: 'Counting instruments and writing up reports by hand leaves room for error.',
    stages: [
      ['Watch', 'Surgical video is processed in real time.'],
      ['Detect', 'A fine-tuned, pre-trained model finds each instrument.'],
      ['Count', 'Detected instruments are counted as the surgery goes on.'],
      ['Transcribe', 'Speech recognition with speaker diarization captures the conversation.'],
      ['Report', 'Video overlays and live analytics automate the reporting.'],
    ],
    features: ['Real-time detection', 'Instrument counting', 'Video overlays', 'Medical transcription', 'API endpoint'],
    tech: ['Object detection', 'Model fine-tuning', 'ASR', 'Speaker diarization', 'Microsoft Azure'],
    result: 'The fine-tuned model reached 80% accuracy and was deployed on Azure behind an API endpoint.',
  },
  {
    id: 'anomaly',
    form: 'outliers',
    title: 'Machine anomaly detection',
    line: 'Spots unusual machine behaviour, and lets you ask about it.',
    caption: 'Two normal groups, and the readings that fall outside them.',
    fact: ['50%', 'less manual monitoring'],
    hue: 0.98, accent: ['#eab2f5', '#92259f'],
    overview: 'An anomaly detection system for machine data, paired with a chat interface for querying it.',
    problem: 'Watching machines by hand takes time, and maintenance needed to happen before a failure instead of after it.',
    stages: [
      ['Read', 'Machine data flows into the system.'],
      ['Isolate', 'Isolation Forest flags readings that are easy to separate from the rest.'],
      ['Cluster', 'DBSCAN groups normal behaviour and leaves the outliers exposed.'],
      ['Ask', 'Teams query the data in plain language through chat.'],
      ['Act', 'Maintenance happens proactively.'],
    ],
    features: ['Two detection methods', 'Chat-based data queries', 'Proactive maintenance'],
    tech: ['Isolation Forest', 'DBSCAN', 'Chat-based data interface'],
    result: 'Manual monitoring fell by 50%.',
  },
];

export const more = [
  ['ESG standards validator', 'Checks ESG reports for carbon emissions, energy use and sustainability compliance, with a Q&A assistant that explains the standards.'],
  ['AI retail dashboard', 'Recommendations, dynamic pricing, inventory optimization, sales forecasting and churn prediction for a retail client.'],
  ['Product data extraction', 'OCR with Nanonets reads brand, ID and expiry from documents and images. Web scraping adds live price comparison across stores.'],
  ['Sales outreach automation', 'Writes personalized marketing emails with LLMs. Outreach effectiveness rose by 15%.'],
];

// s/e are years as decimals; e omitted = still running
export const timeline = [
  { label: 'B.Tech, AI and ML', s: 2020.5, e: 2024.5 },
  { label: 'MoreYeahs internship', s: 2023.5, e: 2023.67 },
  { label: 'Futurism Technologies', s: 2024.08, e: 2026.83 },
  { label: 'Senior AI Engineer', s: 2026.83, main: true },
];

export const jobs = [
  {
    role: 'Senior AI Engineer',
    when: 'November 2026 to present',
    art: true, // the animated workflow, drawn in motion.js
    points: [
      ['AI agents', 'Design and build AI agents that plan a task, call the right tools and hand work to each other.'],
      ['Automation', 'Automate multi-step workflows, so routine work moves between systems without manual handoffs.'],
      ['Integration', 'Connect agents to the data, APIs and tools that teams already use.'],
    ],
  },
  {
    role: 'AI Engineer',
    org: 'Futurism Technologies, Pune',
    when: 'February 2024 to October 2026',
    points: [
      ['Agentic AI', 'Fine-tuned models and built adaptive multi-agent systems that automate work and support decisions in real business use cases.'],
      ['Leadership', 'Led and mentored an AI/ML team, oversaw how its projects were carried out, and supported its technical growth.'],
      ['Interfaces', 'Built the front ends for multiple proofs of concept in React and Streamlit, and connected them to the AI behind them.'],
      ['Delivery', 'Work spanned healthcare training, retail, ESG, sales, machine maintenance and live transcription.'],
    ],
  },
  {
    role: 'Machine Learning Developer, intern',
    org: 'MoreYeahs, Indore',
    when: 'July to August 2023',
    points: [
      ['Forecasting', 'Trained a model that predicts SNMP uptime and downtime. Network downtime incidents fell by 50%.'],
      ['Extraction', 'Wrote regex logic that pulls key details from bank transaction SMS. Data entry errors fell by 60%.'],
    ],
  },
];

// What each case study changed. Use a percentage only if it was really measured:
// full = how many dots of 100 stay filled, and dots explains them.
// Otherwise n is a plain count of what was built, and art picks a drawing from focus.js.
export const impact = [
  { id: 'transcriber', n: '35%', t: 'fewer transcription errors', full: 65, dots: 'Hollow dots are errors that no longer happen, out of every 100.' },
  { id: 'instruments', n: '80%', t: 'detection accuracy', full: 80, dots: 'Filled dots are correct detections, out of every 100.' },
  { id: 'anomaly', n: '50%', t: 'less manual monitoring', full: 50, dots: 'Hollow dots are monitoring work that people no longer do.' },
  { id: 'medlearn', n: '4', t: 'steps automated: transcripts, speakers, clips and metadata', art: 0, dots: 'One long recording becomes short, stepwise clips.' },
  { id: 'shopping', n: '4', t: 'jobs in one chat: questions, search, recommendations and cart', art: 6, dots: 'Separate tasks become a single conversation.' },
];

// measured results from work that has no case study
export const alsoMeasured = [
  ['60%', 'fewer data entry errors', 'Bank SMS extraction, MoreYeahs'],
  ['50%', 'fewer network downtime incidents', 'SNMP forecasting, MoreYeahs'],
  ['15%', 'more effective outreach', 'Sales outreach automation, Futurism Technologies'],
];

export const certs = [
  ['Azure AI Engineer Associate', 'Microsoft', 'April 2026'],
  ['Data Science Professional', 'IBM', 'August 2023'],
  ['TensorFlow Developer Professional', 'Coursera', 'August 2023'],
  ['Programming in Python', 'Python Institute', 'November 2022'],
];

export const courses = ['Artificial intelligence', 'Machine learning', 'Deep learning', 'Pattern recognition', 'Natural language processing', 'Computer vision', 'Networking', 'Databases', 'Operating systems', 'Data structures'];

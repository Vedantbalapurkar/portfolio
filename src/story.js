// Words for the Learn page (learn.html). The 3D shapes named here are drawn in shapes.js.

// year, shape, title, what happened, how it worked, why it still matters
export const history = [
  ['1950', 'question', 'Can machines think?', 'Alan Turing asks the question and proposes a test: can a person tell a machine from a human by its written answers?', 'Turing swapped a question nobody could settle for one that could be tried. A judge chats with a person and a machine, then guesses which is which.', 'People chat with machines every day, and judging the answers is still hard.'],
  ['1956', 'letters', 'The field gets its name', 'A summer workshop at Dartmouth College brings researchers together under a new name: artificial intelligence.', 'The proposal argued that learning and reasoning could be described so precisely that a machine could copy them.', 'The same name now covers everything from spam filters to agents.'],
  ['1958', 'perceptron', 'A machine that learns', 'Frank Rosenblatt’s perceptron learns to tell cards marked on the left from cards marked on the right, without being given the rule.', 'Each input has a weight. After a wrong answer the weights shift a little, until the answers come out right.', 'Neural networks still learn by adjusting their weights from examples.'],
  ['1966', 'teletype', 'The first chatbot', 'At MIT, Joseph Weizenbaum publishes ELIZA. Its best-known script plays a therapist, and people start confiding in it.', 'It looked for keywords and turned the sentence back into a question. It understood nothing.', 'A fluent answer can still be an empty one, so check the content and not the tone.'],
  ['1974', 'winter', 'The first AI winter', 'The promises were bigger than the results. Funding dried up, and progress slowed for years.', 'Programs that worked on small puzzles failed on real problems, because the number of possibilities grew too fast for the computers of the day.', 'The lesson holds: measure first, promise later.'],
  ['1980', 'tree', 'Experts written as rules', 'XCON goes to work at Digital Equipment Corporation, choosing the parts for each customer’s computer order.', 'Specialists’ knowledge was written down as if-then rules. It worked well, but every new product meant more rules to maintain.', 'Rules are still the right tool when the policy is fixed and must be followed exactly.'],
  ['1986', 'layers', 'Networks learn in layers', 'Rumelhart, Hinton and Williams show how backpropagation trains the hidden layers of a network.', 'The error at the end is sent backwards, layer by layer, so each connection learns how much it was to blame.', 'Almost every neural network in use today is trained this way.'],
  ['1997', 'king', 'The king falls', 'IBM’s Deep Blue beats world chess champion Garry Kasparov in a six-game match.', 'It did not learn chess the way people do. It searched millions of positions a second and scored them with rules tuned by experts.', 'Looking ahead before acting is still how agents plan.'],
  ['2012', 'convolution', 'Deep learning takes off', 'AlexNet wins the ImageNet image recognition contest by a wide margin, with a deep network trained on graphics cards.', 'The first layers find edges, later ones find shapes, and the last ones find whole objects. Nobody programmed those features.', 'Graphics cards still train most large models.'],
  ['2013', 'words', 'Words get coordinates', 'A team at Google publishes word2vec, which places words in a space where distance means similarity.', 'The model learns from the words around each word. Take king, subtract man, add woman, and you land near queen.', 'Search by meaning, the first half of RAG, grew out of this idea.'],
  ['2016', 'go', 'A game thought too hard', 'DeepMind’s AlphaGo beats Go champion Lee Sedol four games to one.', 'It learned from human games, then improved by playing against itself. One network suggested moves and another judged the position.', 'Learning from reward now helps train chat models too.'],
  ['2017', 'attention', 'Attention changes everything', 'Google researchers publish the transformer, which weighs every word against every other word at once.', 'Older models read one word at a time and forgot the start. Attention lets each word look straight at the words that matter to it.', 'It is the T in GPT, and the design behind the language and speech models I work with.'],
  ['2018', 'book', 'Read first, specialise later', 'OpenAI’s first GPT and Google’s BERT learn from huge amounts of ordinary text before they are given a job.', 'They practise by guessing missing or next words. After that, a small set of examples is enough to teach one specific task.', 'Fine-tuning a ready-made model is still the fastest way to a specialist one.'],
  ['2020', 'protein', 'AI does science', 'AlphaFold 2 predicts the 3D shape of proteins, a problem biologists had worked on for 50 years.', 'A protein is a chain that folds itself up. The network learned from known structures which parts of the chain end up close together.', 'Demis Hassabis and John Jumper shared the 2024 Nobel Prize in Chemistry for it.'],
  ['2022', 'chat', 'AI becomes a conversation', 'OpenAI releases ChatGPT in November. Anyone can now use a language model just by typing.', 'People ranked the model’s answers, and it was trained towards the ones they preferred. That made it follow instructions instead of just continuing text.', 'Chat has become a normal way to use software.'],
  ['2024', 'stairs', 'Models think before they answer', 'OpenAI previews o1, a model that works through a problem step by step before it replies.', 'It was trained with rewards to try a path, notice a mistake and start again. More thinking time gives better answers on hard problems.', 'It costs time and money, so save it for the questions that need it.'],
  ['Now', 'agents', 'From answers to actions', 'AI agents plan a task, call tools and check the result, and a person approves the steps that matter.', 'A model decides the next step, a tool carries it out, and the result goes back to the model. The loop ends when the goal is met.', 'This is the work I do as a senior AI engineer.'],
];

// One question, followed through a modern system.
// name, shape, title, what happens, label for the example, the example (* = the one that matters), why it matters
export const how = [
  ['Tokens', 'tokens', 'Words become numbers', 'The question is cut into small pieces called tokens, and every piece gets a number the model can work with.', 'The question, in pieces', ['Can', 'I', 'return', 'my', 'order', 'after', '20', 'days', '?'], 'Models are priced and limited by tokens, so a shorter prompt is faster and cheaper.'],
  ['Meaning', 'galaxy', 'Meaning becomes a place', 'An embedding turns the question into a point in space. Texts that mean the same thing land close together, even when they share no words.', 'Close by, and far away', ['*How do I send it back?', '*Refund policy', 'Opening hours'], 'Exact word search misses “send it back”. Search by meaning finds it.'],
  ['Search', 'pages', 'It finds the right page', 'The system compares that point with every passage in the company’s documents, and hands the best few to the model.', 'What it finds', ['*Returns policy', 'Damaged items', 'Gift orders'], 'The answer has a source you can show. Update the document, and the answer changes with it.'],
  ['Writing', 'odds', 'It writes one piece at a time', 'The model reads the question and the passages, picks a likely next token, adds it, and repeats until the answer is done.', 'Yes, you can. The limit is…', ['*30', '14', '60', 'usually'], 'Likely is not the same as true. That is why the search comes before, and the checks come after.'],
  ['Tools', 'loop', 'It does the work', 'An agent goes further than an answer. It calls a tool, reads the result, and decides what to do next.', 'The tools it calls', ['Find the order', 'Check the delivery date', '*Create the return label'], 'Every tool needs clear limits: what it may do, for whom, and how often.'],
  ['Checks', 'shield', 'The work gets checked', 'Rules stop unsafe steps, a person approves the ones that matter, and every run is logged so it can be tested again.', 'What stands guard', ['Fixed rules', '*Human approval', 'Logs', 'Test questions'], 'This is the difference between a good demo and a system people can rely on.'],
];

// Technology in use now: name, what it is, good for, watch out for, and a case study only where it was really used.
export const technology = [
  ['Language models', [
    ['GPT-4o', 'An OpenAI model that works with text, images and sound.', 'Mixed input, such as a photo with a question about it.', 'Cost grows with every token you send.', 'medlearn'],
    ['Claude', 'Anthropic’s family of models, often used for long documents, code and agents.', 'Long inputs and tasks with many steps.', 'Pick the smallest model that passes your tests.'],
    ['LLaMA', 'Meta’s family of open models, which a company can run on its own servers.', 'Private data that may not leave the building.', 'You run the hardware, the updates and the security.'],
    ['Hugging Face', 'The shared library where open models and datasets are published.', 'Finding a ready-made model before training your own.', 'Read the licence before you use a model in a product.'],
    ['Fine-tuning', 'Training a finished model a little more, on examples of one specific job.', 'A steady style, format or narrow skill.', 'It teaches behaviour well, and facts badly.', 'instruments'],
  ]],
  ['Retrieval', [
    ['LlamaIndex', 'Connects language models to a company’s own documents.', 'Loading, splitting and searching many kinds of files.', 'How you split documents matters more than the tool.'],
    ['Pinecone', 'A hosted database that searches by meaning, not by exact words.', 'Large collections, without running a database yourself.', 'Your data sits with a provider, at a monthly cost.'],
    ['ChromaDB', 'An open source vector database that is quick to start with.', 'Prototypes and smaller collections.', 'Test it at your real size before you commit.'],
    ['FAISS', 'Meta’s library for very fast similarity search.', 'Speed, inside your own code.', 'It is a library, so storage and access rules are up to you.'],
    ['Reranking', 'A second, more careful model that sorts the first search results again.', 'Getting the best passage to the top.', 'It adds a little delay to every question.'],
  ]],
  ['Agents', [
    ['LangChain', 'Building blocks that connect models, tools and data.', 'Getting a first version working quickly.', 'Layers of helpers can hide what is really sent to the model.', 'shopping'],
    ['LangGraph', 'Runs agents as a graph, so each step can be saved, repeated or approved.', 'Long tasks that must survive a failure or wait for a person.', 'Draw the graph first. It is easy to add too many steps.', 'service'],
    ['MCP', 'An open standard for connecting AI apps to tools and data, first released in 2024.', 'Writing a connection once and using it in many apps.', 'Treat every server as code you are trusting.'],
    ['CrewAI', 'Gives each agent a role, then lets them work as a team.', 'Work that splits naturally between specialists.', 'More agents mean more calls, more cost and more ways to fail.', 'claims'],
    ['n8n', 'Automates workflows across apps, with AI steps in between.', 'Joining email, forms, databases and chat.', 'Plan for the day one of those apps is down.', 'support'],
  ]],
  ['Speech and vision', [
    ['Whisper', 'Turns speech into text in many languages.', 'Meetings, lectures and recordings.', 'It can invent words in long silences.', 'transcriber'],
    ['MBART-50', 'Translates between 50 languages with one model.', 'Translation on your own servers.', 'Quality differs a lot between languages.', 'transcriber'],
    ['Diarization', 'Works out who spoke, and when.', 'Transcripts with more than one speaker.', 'People talking over each other confuse it.', 'medlearn'],
    ['Object detection', 'Finds things in an image and draws a box around each one.', 'Counting and tracking in live video.', 'New lighting or a new camera can lower the accuracy.', 'instruments'],
    ['OpenCV', 'The standard toolkit for working with images and video.', 'Preparing frames before a model sees them.', 'Simple rules break when the scene changes.'],
  ]],
  ['Prediction', [
    ['Scikit-learn', 'Reliable classic machine learning for tables of data.', 'Rows and columns, with answers you can explain.', 'Good columns matter more than the choice of model.'],
    ['TensorFlow', 'Google’s framework for building and training neural networks.', 'Models that must run on many kinds of device.', 'A lot of machinery for a small problem.'],
    ['Isolation Forest', 'Finds unusual readings by how easily they separate from the rest.', 'Spotting faults without labelled examples.', 'You must guess how rare a fault is.', 'anomaly'],
    ['DBSCAN', 'Groups similar points together and leaves the odd ones out.', 'Groups of any shape, when you don’t know how many.', 'Its distance setting needs care.', 'anomaly'],
  ]],
  ['Chat and apps', [
    ['Botpress', 'A platform for building and running chatbots.', 'Guided conversations on several channels.', 'Design the way out to a person first.'],
    ['Streamlit', 'Turns a Python script into a web app.', 'Showing a model to people the same day.', 'Not meant for heavy public traffic.'],
    ['React', 'The most common library for building web interfaces.', 'Products people use every day.', 'Show the answer as it is written, or it feels slow.'],
    ['Flask', 'A small Python framework for web services.', 'Simple APIs with few parts.', 'You add checks and documentation yourself.'],
  ]],
  ['Production', [
    ['Docker', 'Packs an app so it runs the same way everywhere.', 'Moving from a laptop to a server without surprises.', 'Images with models inside become very large.'],
    ['FastAPI', 'Puts a model behind a fast, documented API.', 'Many requests at the same time.', 'Slow model calls need a queue.'],
    ['MLflow', 'Keeps track of experiments and model versions.', 'Knowing which model is live, and why.', 'It only helps if every run is logged.'],
    ['DVC', 'Version control for data and models.', 'Repeating a result months later.', 'The team has to agree to use it.'],
    ['GitHub Actions', 'Tests and deploys every change automatically.', 'Catching a mistake before users do.', 'Keep passwords and keys in its secret store.'],
  ]],
  ['Quality and safety', [
    ['Test sets', 'Real questions with known good answers, run after every change.', 'Proving that a new prompt or model is better.', 'Keep adding the questions that went wrong.'],
    ['Guardrails', 'Checks around the model that block unsafe input and output.', 'Private data, off-topic requests and forbidden actions.', 'Too strict, and honest users get blocked.'],
    ['Human approval', 'A person confirms the steps that cost money or can’t be undone.', 'Refunds, messages and deletions.', 'Ask too often, and people stop reading.', 'claims'],
    ['Tracing', 'Records every step, tool call and cost of a run.', 'Finding out why an answer was wrong.', 'Logs can hold private data, so protect them.'],
    ['Red teaming', 'Attacking your own system before someone else does.', 'Finding prompts that trick the model.', 'Repeat it whenever a tool is added.'],
  ]],
];

// approach, use it when, watch out for, case study
export const guide = [
  ['Fixed workflow', 'The steps are known, and the same every time.', 'It stops when the input changes shape.', 'invoices'],
  ['Classic machine learning', 'Your data is rows of numbers, and you want a prediction or a warning.', 'The world drifts, so check the model against new data.', 'anomaly'],
  ['Prompting', 'The model already knows enough, and only needs clear instructions and a format.', 'Small changes in wording change the result. Test on real examples.', 'medlearn'],
  ['Retrieval (RAG)', 'Answers must come from your own documents, or the facts change often.', 'The answer is only as good as the page it finds. Measure the search first.', 'service'],
  ['Fine-tuning', 'You need one narrow skill or style, and have clean examples of it.', 'New data means training again.', 'instruments'],
  ['Agents', 'The task takes several steps, and the next one depends on the last.', 'Every step can fail. Limit the tools and log everything.', 'shopping'],
];

// year, title, authors, why it is worth the time, link
export const papers = [
  ['1950', 'Computing Machinery and Intelligence', 'Alan Turing', 'The question that started the field, and still an easy read.', 'https://doi.org/10.1093/mind/LIX.236.433'],
  ['2012', 'ImageNet Classification with Deep Convolutional Neural Networks', 'Krizhevsky, Sutskever and Hinton', 'AlexNet, the result that turned the field to deep learning.', 'https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html'],
  ['2013', 'Efficient Estimation of Word Representations in Vector Space', 'Mikolov and others', 'word2vec: how words became points in space.', 'https://arxiv.org/abs/1301.3781'],
  ['2017', 'Attention Is All You Need', 'Vaswani and others', 'The transformer. If you read only one, read this.', 'https://arxiv.org/abs/1706.03762'],
  ['2020', 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 'Lewis and others', 'The paper that gave RAG its name.', 'https://arxiv.org/abs/2005.11401'],
  ['2021', 'LoRA: Low-Rank Adaptation of Large Language Models', 'Hu and others', 'Fine-tuning a large model by training only a small part of it.', 'https://arxiv.org/abs/2106.09685'],
  ['2022', 'Training language models to follow instructions with human feedback', 'Ouyang and others', 'How people’s preferences made models helpful.', 'https://arxiv.org/abs/2203.02155'],
  ['2022', 'ReAct: Synergizing Reasoning and Acting in Language Models', 'Yao and others', 'The think, act, observe loop inside most agents.', 'https://arxiv.org/abs/2210.03629'],
  ['2022', 'Robust Speech Recognition via Large-Scale Weak Supervision', 'Radford and others', 'Whisper, the speech model in my live transcriber.', 'https://arxiv.org/abs/2212.04356'],
  ['2023', 'Lost in the Middle: How Language Models Use Long Contexts', 'Liu and others', 'Why sending the model more text can make the answer worse.', 'https://arxiv.org/abs/2307.03172'],
];

export const terms = [
  ['Agent', 'A model that can plan, use tools and act until a goal is met.'],
  ['Context window', 'How much text a model can take in at once.'],
  ['Embedding', 'A list of numbers that stands for the meaning of a text or image.'],
  ['Evaluation', 'Measuring a system against known good answers.'],
  ['Fine-tuning', 'Extra training that teaches a finished model one job.'],
  ['Grounding', 'Tying an answer to a source that can be checked.'],
  ['Hallucination', 'A confident answer that is not true.'],
  ['Inference', 'Running a trained model to get an answer.'],
  ['Latency', 'The wait between the question and the answer.'],
  ['Overfitting', 'Memorising the examples instead of learning the pattern.'],
  ['Prompt injection', 'Hidden text that tricks a model into following an attacker’s orders.'],
  ['RAG', 'Finding the right passages first, then answering from them.'],
  ['Temperature', 'How freely a model picks less likely words.'],
  ['Token', 'A piece of a word, and the unit models read and are priced by.'],
  ['Vector database', 'A store that finds items by closeness of meaning.'],
];

// year, shape, title, text, small facts, case studies
export const learning = [
  ['2020', 'cap', 'The foundations', 'A B.Tech in Artificial Intelligence and Machine Learning at Acropolis Institute of Technology and Research, from 2020 to 2024.', ['Machine learning', 'Deep learning', 'Natural language processing', 'Computer vision', 'Pattern recognition', 'Databases', 'Data structures']],
  ['2022', 'braces', 'Python, properly', 'During the degree I earned the Programming in Python certificate from the Python Institute. Python is still the language I use every day, next to SQL, C++ and Git.', ['Programming in Python, Python Institute']],
  ['2023', 'forecast', 'First models at work', 'As an intern at MoreYeahs I trained a model that predicts when a network will go down, and downtime incidents fell by 50%. I also wrote the logic that reads bank messages, which cut data entry errors by 60%.', ['Data Science Professional, IBM', 'TensorFlow Developer Professional, Coursera']],
  ['2024', 'blocks', 'From models to systems', 'At Futurism Technologies I put fine-tuning, speech, vision and agents together into working products, and led and mentored an AI/ML team.', [], ['medlearn', 'transcriber', 'shopping', 'instruments', 'anomaly']],
  ['2026', 'cloud', 'Certified on Azure', 'In April I became a Microsoft certified Azure AI Engineer Associate. On Azure I have deployed a fine-tuned detection model behind an API.', ['Azure AI Engineer Associate, Microsoft'], ['instruments']],
  ['Now', 'endless', 'Agents, and still learning', 'Since November 2026 I’m a senior AI engineer. I build agents that plan a task, call the right tools and hand work to each other. The field moves every month, so the learning doesn’t stop.', ['AI agents', 'Workflow automation', 'Integration']],
];

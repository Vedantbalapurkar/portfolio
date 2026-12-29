// Words for the Learn page (learn.html). The 3D shapes named here are drawn in shapes.js.

// year, shape, title, what happened, why it still matters
export const history = [
  ['1950', 'question', 'Can machines think?', 'Alan Turing asks the question and proposes a test: can a person tell a machine from a human by its written answers?', 'People chat with machines every day, and judging the answers is still hard.'],
  ['1956', 'letters', 'The field gets its name', 'A summer workshop at Dartmouth College brings researchers together under a new name: artificial intelligence.', 'The same name now covers everything from spam filters to agents.'],
  ['1958', 'perceptron', 'A machine that learns', 'Frank Rosenblatt’s perceptron learns to tell cards marked on the left from cards marked on the right, without being given the rule.', 'Neural networks still learn by adjusting their weights from examples.'],
  ['1974', 'winter', 'The first AI winter', 'The promises were bigger than the results. Funding dried up, and progress slowed for years.', 'The lesson holds: measure first, promise later.'],
  ['1986', 'layers', 'Networks learn in layers', 'Rumelhart, Hinton and Williams show how backpropagation trains hidden layers, by sending the error backwards through the network.', 'Almost every neural network in use today is trained this way.'],
  ['1997', 'king', 'The king falls', 'IBM’s Deep Blue beats world chess champion Garry Kasparov in a six-game match.', 'It won by searching ahead. Looking ahead before acting is still how agents plan.'],
  ['2012', 'convolution', 'Deep learning takes off', 'AlexNet wins the ImageNet image recognition contest by a wide margin, with a deep network trained on graphics cards.', 'Graphics cards still train most large models.'],
  ['2016', 'go', 'A game thought too hard', 'DeepMind’s AlphaGo beats Go champion Lee Sedol four games to one. It learned from human games, then from playing itself.', 'Learning from reward now helps train chat models too.'],
  ['2017', 'attention', 'Attention changes everything', 'Google researchers publish the transformer, which weighs every word against every other word at once.', 'It is the T in GPT, and the design behind the language and speech models I work with.'],
  ['2022', 'chat', 'AI becomes a conversation', 'OpenAI releases ChatGPT in November. Anyone can now use a language model just by typing.', 'Chat has become a normal way to use software.'],
  ['Now', 'agents', 'From answers to actions', 'AI agents plan a task, call tools and check the result, and a person approves the steps that matter.', 'This is the work I do as a senior AI engineer.'],
];

// Technology in use now. The third entry links to a case study, and only where the project really used it.
export const technology = [
  ['Language models', [
    ['GPT-4o', 'An OpenAI model that works with text, images and sound.', 'medlearn'],
    ['LLaMA', 'Meta’s family of open models, which a company can run on its own servers.'],
    ['Hugging Face', 'The shared library where open models and datasets are published.'],
    ['Fine-tuning', 'Training a finished model a little more, on examples of one specific job.', 'instruments'],
  ]],
  ['Retrieval', [
    ['LlamaIndex', 'Connects language models to a company’s own documents.'],
    ['Pinecone', 'A hosted database that searches by meaning, not by exact words.'],
    ['ChromaDB', 'An open source vector database that is quick to start with.'],
    ['FAISS', 'Meta’s library for very fast similarity search.'],
  ]],
  ['Agents', [
    ['LangChain', 'Building blocks that connect models, tools and data.', 'shopping'],
    ['LangGraph', 'Runs agents as a graph, so each step can be saved, repeated or approved.', 'service'],
    ['MCP', 'An open standard for connecting AI apps to tools and data, first released in 2024.'],
    ['CrewAI', 'Gives each agent a role, then lets them work as a team.', 'claims'],
    ['n8n', 'Automates workflows across apps, with AI steps in between.', 'support'],
  ]],
  ['Speech and vision', [
    ['Whisper', 'Turns speech into text in many languages.', 'transcriber'],
    ['MBART-50', 'Translates between 50 languages with one model.', 'transcriber'],
    ['Diarization', 'Works out who spoke, and when.', 'medlearn'],
    ['Object detection', 'Finds things in an image and draws a box around each one.', 'instruments'],
    ['OpenCV', 'The standard toolkit for working with images and video.'],
  ]],
  ['Prediction', [
    ['Scikit-learn', 'Reliable classic machine learning for tables of data.'],
    ['TensorFlow', 'Google’s framework for building and training neural networks.'],
    ['Isolation Forest', 'Finds unusual readings by how easily they separate from the rest.', 'anomaly'],
    ['DBSCAN', 'Groups similar points together and leaves the odd ones out.', 'anomaly'],
  ]],
  ['Production', [
    ['Docker', 'Packs an app so it runs the same way everywhere.'],
    ['FastAPI', 'Puts a model behind a fast, documented API.'],
    ['MLflow', 'Keeps track of experiments and model versions.'],
    ['DVC', 'Version control for data and models.'],
    ['GitHub Actions', 'Tests and deploys every change automatically.'],
  ]],
];

// year, shape, title, text, small facts
export const learning = [
  ['2020', 'cap', 'The foundations', 'A B.Tech in Artificial Intelligence and Machine Learning at Acropolis Institute of Technology and Research, from 2020 to 2024.', ['Machine learning', 'Deep learning', 'Natural language processing', 'Computer vision', 'Pattern recognition']],
  ['2023', 'forecast', 'First models at work', 'As an intern at MoreYeahs, I trained a model that predicts when a network will go down. Downtime incidents fell by 50%.', ['Data Science Professional, IBM', 'TensorFlow Developer Professional, Coursera']],
  ['2024', 'blocks', 'From models to systems', 'At Futurism Technologies I put fine-tuning, retrieval, speech, vision and agents together into working products, and led and mentored an AI/ML team.', ['Fine-tuning', 'RAG', 'Speech', 'Vision', 'Multi-agent systems']],
  ['2026', 'endless', 'Agents, and still learning', 'I now build agents that plan a task, call the right tools and hand work to each other. The field moves every month, so the learning doesn’t stop.', ['Azure AI Engineer Associate, Microsoft']],
];

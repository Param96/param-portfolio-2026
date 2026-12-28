/**
 * What the AI Lab teaches. None of it is about Param's projects, which have a page of their own, and none of it is his
 * research: these are explanations of well-known ideas. Each experiment says plainly how much of it is real.
 */
export type ExperimentId = "network" | "tokens" | "sentiment" | "embeddings" | "overfitting" | "agent";
export interface Experiment {
  id: ExperimentId;
  title: string;
  /** Two words at most, for the sign over the bench. */
  sign: string;
  ask: string;
  about: string;
  /** Computed: the result is worked out in the browser. Rules and Illustration are not machine learning. */
  kind: "Really runs" | "Simple rules" | "Illustration" | "Simulation";
  honest: string;
  note: string;
}

export const EXPERIMENTS: readonly Experiment[] = [
  { id: "network", title: "Neural Network Playground", sign: "Neural network", ask: "Can you build a network that solves the ring?", about: "Add layers and neurons, then watch the connections change as the network learns to tell fireflies from moths.", kind: "Really runs", honest: "This is a real but tiny neural network, trained in your browser. The points are made up.", note: "learning" },
  { id: "tokens", title: "Tokenisation Laboratory", sign: "Tokens", ask: "Where does a language model cut your sentence?", about: "Type a sentence and see it cut into tokens, the pieces a language model reads.", kind: "Really runs", honest: "This is real byte-pair encoding, but it learned its pieces from one short passage. Large models learn tens of thousands of pieces, so they would cut your sentence differently.", note: "tokenisation" },
  { id: "sentiment", title: "Sentiment Analysis Station", sign: "Sentiment", ask: "Can you fool a machine that counts happy words?", about: "Write a sentence and see which words make it read as positive or negative.", kind: "Simple rules", honest: "This is a word list with a few rules, not a trained model, so it gives no confidence score. It is here to show how such a method works, and how it fails.", note: "sentiment" },
  { id: "embeddings", title: "Embedding Explorer", sign: "Embeddings", ask: "Can two sentences mean the same with no words in common?", about: "Compare sentences by meaning, once each one has been turned into a list of numbers.", kind: "Illustration", honest: "I chose these numbers by hand to show the idea. A real model learns hundreds of them, and they have no tidy names. The similarity sum is the real one.", note: "embedding" },
  { id: "overfitting", title: "Overfitting Demonstration", sign: "Overfitting", ask: "When does a better fit become a worse model?", about: "Turn up a model's complexity and see it stop learning the pattern and start memorising the points.", kind: "Really runs", honest: "These are real curves fitted in your browser to made-up points.", note: "overfitting" },
  { id: "agent", title: "Agent Decision Simulator", sign: "AI agent", ask: "What does an agent do when a tool lets it down?", about: "Give an agent a goal, choose its tools, and step through what it decides.", kind: "Simulation", honest: "Nothing here is a real agent. No tool runs, nothing is looked up, and every result is a pretend one, written in advance.", note: "agents" },
];

/** The two large machines. They have rooms of their own. */
export const MACHINES = [
  { id: "reactor", title: "The Experiment Reactor", kind: "Simulation", about: "Wake the machine, set five controls and run a cycle. It stays calm while the energy matches the work, and shuts itself down when it does not.", honest: "It is a pretend machine with simple rules. Its readings are simulated, out of 100, and measure nothing real: not physics, and not any AI model." },
  { id: "testing", title: "The Model Testing Chamber", kind: "Really runs", about: "Set up two models side by side, run them on the same made-up points, and see which one does better on points it has never seen.", honest: "The curves are really fitted in your browser, by least squares with ridge regularisation. The points are made up, so the results show an idea. They are not research findings or benchmarks." },
] as const;

export const TAGS = ["Learning", "Language", "Judgement", "Systems"] as const;
export interface Note {
  id: string;
  question: string;
  tag: (typeof TAGS)[number];
  /** What is scribbled on the card. */
  short: string;
  body: readonly string[];
  example: string;
  related: readonly string[];
  experiment?: ExperimentId;
  /** Where the idea was first set out, for the ones with one clear source. */
  source?: { label: string; href: string };
}

export const NOTES: readonly Note[] = [
  {
    id: "learning", question: "How do neural networks learn?", tag: "Learning", short: "Guess. Measure the mistake. Nudge every weight. Repeat.",
    body: ["A neural network is a long chain of simple sums. Each connection has a weight: a number that says how much one neuron listens to another.", "To learn, the network makes a guess and measures how wrong it was. Backpropagation then works out how much each weight added to the mistake, and gradient descent moves each one a little in the direction that reduces it.", "The learning rate sets the size of that step. Too small and learning crawls. Too large and it jumps past the answer."],
    example: "Like tuning a radio by ear: turn the dial a little, listen, and keep turning whichever way sounds clearer.",
    related: ["overfitting", "evaluation", "attention"], experiment: "network",
  },
  {
    id: "embedding", question: "What is an embedding?", tag: "Language", short: "A place on a map of meaning.",
    body: ["An embedding is a list of numbers that stands for a word, a sentence or a picture. A model learns the numbers so that things used in similar ways end up close together.", "Closeness is often measured with cosine similarity, which compares the direction of two lists of numbers and ignores their length.", "The single numbers rarely mean anything on their own. The meaning is in the distances."],
    example: "“The kitten is asleep” and “A cat naps” share no words, but their embeddings should be neighbours.",
    related: ["tokenisation", "retrieval", "attention"], experiment: "embeddings",
    source: { label: "Mikolov et al., 2013: learning word vectors", href: "https://arxiv.org/abs/1301.3781" },
  },
  {
    id: "overfitting", question: "Why does overfitting happen?", tag: "Learning", short: "It learned the answers, not the lesson.",
    body: ["A model overfits when it learns the accidents in its training examples as well as the pattern. It does very well on what it has seen, and badly on anything new.", "It happens most easily when a model is very flexible, the examples are few or noisy, or training goes on too long.", "Holding back some examples as a validation set shows it: training error keeps falling while validation error starts to rise. More data, a simpler model or stopping early can all help."],
    example: "A student who memorises last year's exam paper gets full marks on that paper, and only that paper.",
    related: ["evaluation", "learning"], experiment: "overfitting",
  },
  {
    id: "attention", question: "How does attention work?", tag: "Language", short: "Every word asks: who here matters to me?",
    body: ["Attention lets a model decide, for each token, how much to look at every other token it can see.", "Each token makes a query, a key and a value. The query of one is compared with the keys of the others, and the scores are turned into weights that add up to one. The result is a blend of the values, mixed in those proportions.", "Many of these run side by side as heads, and transformers are built from layers of them."],
    example: "In “the robot dropped the cup because it was slippery”, attention can help link “it” to “cup”.",
    related: ["tokenisation", "embedding", "hallucination"],
    source: { label: "Vaswani et al., 2017: Attention Is All You Need", href: "https://arxiv.org/abs/1706.03762" },
  },
  {
    id: "agents", question: "What makes an agent more than a chatbot?", tag: "Systems", short: "A chatbot answers. An agent acts, checks, and tries again.",
    body: ["A chatbot takes a message and writes a reply. An agent is given a goal, and runs in a loop: choose a next step, use a tool, look at what came back, decide what to do now.", "The language model may be the same in both. What differs is the loop, the tools and the memory around it.", "Because an agent can act, its mistakes can matter more. Good ones have limits, ask before risky steps, and know when to stop."],
    example: "Asked about the weather, a chatbot talks about rain. An agent checks the forecast, and moves the picnic.",
    related: ["retrieval", "hallucination", "evaluation"], experiment: "agent",
  },
  {
    id: "tokenisation", question: "How does tokenisation work?", tag: "Language", short: "Models do not read words. They read pieces.",
    body: ["Before a language model reads anything, the text is cut into tokens and each token is swapped for a number.", "Byte-pair encoding is a common way to do it. Start with single characters, find the pair that appears together most often, join it into one piece, and repeat thousands of times. Common words end up whole, and rare ones stay in parts.", "This is why models are often limited and priced by tokens, and why they can struggle to count the letters in a word."],
    example: "A model may read “unfolding” as “un”, “fold” and “ing”.",
    related: ["embedding", "attention"], experiment: "tokens",
    source: { label: "Sennrich et al., 2015: byte-pair encoding for text", href: "https://arxiv.org/abs/1508.07909" },
  },
  {
    id: "retrieval", question: "What is retrieval-augmented generation?", tag: "Systems", short: "Look it up first. Then answer.",
    body: ["Retrieval-augmented generation, or RAG, gives a language model something to read before it answers. The question is used to search a set of documents, and the best matches are put in front of the model.", "It lets a model use facts it was never trained on, and makes it possible to show where an answer came from.", "It is only as good as the search. If the wrong page is found, the answer can be wrong with great confidence."],
    example: "An open-book exam instead of one from memory. Sir Quillion works this way: he looks in his book before he speaks.",
    related: ["hallucination", "embedding", "agents"],
    source: { label: "Lewis et al., 2020: retrieval-augmented generation", href: "https://arxiv.org/abs/2005.11401" },
  },
  {
    id: "evaluation", question: "How do we judge a model?", tag: "Judgement", short: "On questions it has never seen.",
    body: ["A model is judged on examples kept back from training. If it has seen them before, the score says little.", "The right measure depends on the job. Precision asks: of the things it flagged, how many were right? Recall asks: of the things it should have flagged, how many did it find?", "Accuracy alone can mislead when one kind of answer is much more common than the other."],
    example: "If one email in a hundred is spam, a filter that never flags anything is right ninety-nine times out of a hundred, and useless.",
    related: ["overfitting", "sentiment", "hallucination"],
  },
  {
    id: "hallucination", question: "Why do language models make things up?", tag: "Judgement", short: "It was asked for likely words, not true ones.",
    body: ["A language model is trained to continue text in a likely way. Likely and true often agree, but nothing in that step checks the facts.", "Gaps or mistakes in the training data, unclear questions and being pushed to answer anyway all make it worse. The writing stays just as smooth, which is what makes it hard to spot.", "Giving the model sources, letting it say “I don't know” and checking its answers all help. None of them removes the problem."],
    example: "Ask for a book on a rare subject, and a model may invent a title that sounds exactly right.",
    related: ["retrieval", "evaluation", "attention"],
    source: { label: "Ji et al., 2022: a survey of hallucination", href: "https://arxiv.org/abs/2202.03629" },
  },
  {
    id: "sentiment", question: "How does sentiment analysis work?", tag: "Language", short: "Finding the mood of a sentence. Sarcasm not included.",
    body: ["Sentiment analysis sorts text by the feeling in it: usually positive, negative or neutral.", "The simplest way counts words from a list, with rules for “not” and “very”. Trained models learn from labelled examples instead, so they can use the whole sentence and not only the words in it.", "Both can stumble on sarcasm, mixed feelings and words that change meaning from one subject to another."],
    example: "“Unpredictable” is praise for a film, and a complaint about brakes.",
    related: ["evaluation", "tokenisation"], experiment: "sentiment",
  },
];

/** The page the researcher's notebook does not show at first. */
export const FORMULA = { title: "The forgotten formula", line: "σ′(x) = σ(x) · (1 − σ(x))", text: "The slope of the sigmoid is made out of the sigmoid itself. It is never more than a quarter, so passing a mistake back through many sigmoid layers can shrink it to almost nothing. That is one reason deep networks were once so hard to train." };

export type ConceptId = "learning" | "language" | "vision" | "reasoning" | "intelligence" | "data" | "memory" | "automation";
export interface Concept { id: ConceptId; name: string; text: string; experiment: ExperimentId; why: string }
/** The lights over the pool: broad ideas, and no picture of any real system. */
export const CONCEPTS: readonly Concept[] = [
  { id: "language", name: "Language", text: "To a model, a sentence is a row of numbers. Cutting it into pieces comes first.", experiment: "tokens", why: "See where your sentence is cut" },
  { id: "reasoning", name: "Reasoning", text: "Breaking a hard question into easier ones, and checking each answer before the next.", experiment: "agent", why: "Watch a pretend agent plan" },
  { id: "vision", name: "Vision", text: "A picture is a grid of numbers. Layers of neurons turn edges into shapes, and shapes into things with names.", experiment: "network", why: "Build the layers yourself" },
  { id: "memory", name: "Memory", text: "Finding what is related, not only what matches. Close meanings are stored close together.", experiment: "embeddings", why: "Compare two meanings" },
  { id: "learning", name: "Learning", text: "Being wrong by a little less each time.", experiment: "network", why: "Train a small network" },
  { id: "intelligence", name: "Intelligence", text: "People still disagree about what it is. A machine that counts happy words can look clever for a while.", experiment: "sentiment", why: "Try to fool the machine" },
  { id: "data", name: "Data", text: "A model learns whatever is in its examples, including the mistakes.", experiment: "overfitting", why: "See a model memorise noise" },
  { id: "automation", name: "Automation", text: "Letting a machine act and not only answer. Knowing when to stop is the hard part.", experiment: "agent", why: "Give an agent a goal" },
];

export const machine = (id: (typeof MACHINES)[number]["id"]) => MACHINES.find((item) => item.id === id)!;
export const experiment = (id: ExperimentId) => EXPERIMENTS.find((item) => item.id === id)!;
export const note = (id: string) => NOTES.find((item) => item.id === id)!;

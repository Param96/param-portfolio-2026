# Draft logbook entries, waiting for Param

None of these is published. Each uses only facts already recorded in `content/experiments.json`. Check that they say what you
would say, change what you like, then add the ones you want in the Studio (how: `docs/logbook.md`). The dates are yours to set.

## 1. 100% is a question, not an answer
- **Category:** Lessons learned · **Experiment:** The perfect score that meant nothing · **Tags:** evaluation, synthetic data
- **Short description:** My classifier scored 100% on records it had never seen. I had also written the rules that labelled them.
- **Full note:** The held-back test did what it should: 400 records the model had not trained on. But the same five rules had
  labelled all 2,000. So the test asked whether the model had found my rules, and it had. It never asked about a real course page.
  Next time I will ask who wrote the labels before I look at the score.

## 2. "Postcode" goes to the coding agent
- **Category:** Failed approaches · **Experiment:** When a keyword pretends to be a decision · **Tags:** agents, routing
- **Short description:** Jarvis passes a message to its coding agent if it contains "code". So does "postcode".
- **Full note:** The rule was meant to be a stand-in until a model could choose. It looks for letters, so "postcode" counts and
  "fix this broken function" does not. "Update" even sets off the clock, because it contains "date". A test with awkward messages
  would have shown this on the first day.

## 3. Four networks, one email apart
- **Category:** Model comparisons · **Experiment:** Does a bigger network catch more spam? · **Tags:** neural networks, coursework
- **Short description:** 16 neurons did as well as 192. The slower ones only took longer.
- **Full note:** Three of the four networks scored 98.7% and the one with the most neurons 98.6%, a gap of one email in 1,146.
  Training took 2.3 to 5.1 seconds. This was one run of each, so I would not call any of them better. I would start with the small one.

## 4. The word list saw the test emails
- **Category:** Failed approaches · **Experiment:** Does a bigger network catch more spam? · **Tags:** data leakage, coursework
- **Short description:** I built the vocabulary from every email, then set the test ones aside. That is the wrong order.
- **Full note:** The effect may be small here, but I have not measured it. The fix is simple: split first, then build the word
  list from the training emails only. I would like to run it again that way and compare.

## 5. Better score, blinder model
- **Category:** Discoveries · **Experiment:** When 88% is worse than guessing · **Tags:** imbalance, coursework
- **Short description:** Limiting the tree raised its accuracy and cut the rare rows it found from about 5% to about 1%.
- **Full note:** Always answering "Low" scores 93.8%. The full tree scored 88.1%, the limited one 94.6%. If the rare rows are the
  ones that matter, the tree with the better score is the worse one. Accuracy alone would never have told me.

## 6. Can a check catch a wrong sentence with no number in it?
- **Category:** Open problems · **Experiment:** Stopping a character making things up · **Tags:** language models, evaluation
- **Short description:** Sir Quillion cannot invent a number. He could still get a plain sentence wrong.
- **Full note:** Every figure and address is checked before he speaks, but a false claim without one would pass. I also have no
  score for how often he is right. A fixed list of questions with known answers would be a start.

## 7. One agent or three?
- **Category:** Future experiments · **Experiment:** When a keyword pretends to be a decision · **Tags:** agents, evaluation
- **Short description:** Let a model choose which agent answers, then test it against one assistant doing everything.
- **Full note:** I built the agents before I had shown that splitting the work helps. The fair test is the same tasks, the same
  model, and one assistant on the other side.

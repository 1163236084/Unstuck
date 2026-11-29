// UNSTUCK knowledge base — what the agent knows about each kind of blocker.
// The agent looks this up with the get_unstick_technique tool once it has diagnosed
// the blocker, so the step it gives is grounded in a technique, not invented on the spot.
// Edit this file to teach the agent new techniques; no prompt changes needed.

export const BLOCKERS = {
  unclear: {
    label: "Unclear finish line",
    signs: "They can't say what 'done' or 'good' looks like; they keep rereading the brief; every start feels wrong.",
    techniques: [
      { name: "Define done", how: "Write one sentence: 'This is finished when…'. Or the one question the work must answer.", example: "\"The report is done when a stranger could understand what I built and why.\"" },
      { name: "Who is it for", how: "Name the one person who will read or use it, and what they need from it.", example: "\"My supervisor, who needs to see I tested it.\"" },
      { name: "Find the rubric", how: "Open the assignment, brief, ticket or email and copy the requirements into a list.", example: "Paste the 4 grading criteria at the top of the doc." }
    ],
    avoid: "Don't give a 'start writing' step — they don't know what they're aiming at yet."
  },
  too_big: {
    label: "Too big to grab",
    signs: "They describe the whole project at once; 'there's so much'; no part feels like a starting point.",
    techniques: [
      { name: "Smallest visible piece", how: "Pick one section, one file, one email, one drawer — the part that can be finished in one sitting.", example: "Write only the 'Tools used' section." },
      { name: "Skeleton first", how: "Write just the headings or the list of parts, nothing inside them.", example: "Create the 6 chapter headings in the doc." },
      { name: "Time box", how: "Agree to work for 10 minutes only, then stop and decide again.", example: "Set a 10-minute timer and clear one shelf." }
    ],
    avoid: "Don't give a step that is itself big ('do the introduction'). If it takes more than 15 minutes, cut it again."
  },
  unfamiliar: {
    label: "Never done this before",
    signs: "'I don't know how'; 'where do people even start'; first time doing this kind of task.",
    techniques: [
      { name: "Find one example", how: "Look at one finished example of the same thing for 5 minutes and note its parts.", example: "Open last year's best project report from the department and list its headings." },
      { name: "Borrow a template", how: "Find a template or checklist and fill in only the first field.", example: "Download a CV template and fill in just your name and contact line." },
      { name: "Ask one person", how: "Send one short message to someone who has done it, with one specific question.", example: "\"How did you structure your methods chapter?\"" }
    ],
    avoid: "Don't assume knowledge they lack. The first step is to learn just enough, not to produce."
  },
  overwhelmed: {
    label: "Too many things at once",
    signs: "Several tasks, deadlines or worries mixed together; jumping between them; 'I don't know what to do first'.",
    techniques: [
      { name: "Brain dump", how: "Write every open task on one list, without sorting, until nothing is left in their head.", example: "2 minutes: list everything due this week." },
      { name: "Pick the domino", how: "From the list, choose the one task that is due first or that unblocks the others.", example: "Email the professor first — two other tasks depend on the answer." },
      { name: "Park the rest", how: "Explicitly set the other tasks aside for today.", example: "Write 'not today' next to everything except one." }
    ],
    avoid: "Don't add anything new to their pile. One thing only."
  },
  fear: {
    label: "Fear / perfectionism",
    signs: "'It'll sound stupid'; 'what if it's wrong'; rewriting the first line; worry about judgment or failure.",
    techniques: [
      { name: "Ugly first draft", how: "Make a deliberately rough version nobody will see — bullets, plain words, no editing.", example: "5 messy bullets of what you built." },
      { name: "Lower the audience", how: "Write it as if explaining to a friend, or a voice note to themselves.", example: "Record a 2-minute voice memo explaining the project, then type it up." },
      { name: "Label it draft", how: "Name the file 'DRAFT — rough' so it's allowed to be bad.", example: "Rename the doc 'report_ROUGH_v0'." }
    ],
    avoid: "Don't give a step that will be judged (sending, submitting, posting). Keep the first step private."
  },
  missing_info: {
    label: "Waiting on something",
    signs: "They need an answer, a decision, a file, access, a tool or a person before they can continue.",
    techniques: [
      { name: "Send the one message", how: "Write and send the single question that gets the missing piece.", example: "\"Can you send the dataset link by Thursday?\"" },
      { name: "Decide with a default", how: "If it's their own decision, pick the default option for now and note it can change.", example: "Use the blue template; revisit later." },
      { name: "Work around it", how: "Find the part of the task that doesn't depend on the missing piece and do that.", example: "Write the parts of the report that don't need the final results." }
    ],
    avoid: "Don't let 'waiting' become the plan. The step is the action that ends the waiting."
  },
  low_energy: {
    label: "Low energy",
    signs: "Tired, drained, unmotivated, 'can't be bothered', the task is dull, end of a long day.",
    techniques: [
      { name: "Physical start", how: "The smallest physical action: open the file, lay out the materials, sit at the desk.", example: "Just open the doc and put the cursor on the first line." },
      { name: "Five minutes only", how: "Agree to 5 minutes with permission to stop after.", example: "5-minute timer, stop when it rings if you want." },
      { name: "Easiest part first", how: "Do the most mechanical, low-thinking part of the task.", example: "Format the references list." }
    ],
    avoid: "Don't push effort. If they are exhausted, a real rest can be the right step — say so honestly."
  },
  other: {
    label: "What's in the way",
    signs: "None of the other types fit.",
    techniques: [
      { name: "Name the first physical action", how: "Ask: what would your hands do first? Make that the step.", example: "Open the email draft." }
    ],
    avoid: "Don't force a category. Describe the real obstacle in their words."
  }
};

export const BLOCKER_TYPES = Object.keys(BLOCKERS);

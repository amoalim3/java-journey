(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }
  const lesson = window.JavaJourney.getActiveLessonFromUrl();
  await window.JavaJourney.setActiveLessonId(lesson.id);
  window.JavaJourney.syncLessonNav(lesson.id);
  window.JavaJourney.initTopbarAccount();
  let state = window.JavaJourney.loadState();
  const assessmentLink = document.getElementById("assessment-link");
  if (!window.JavaJourney.isAssessmentUnlocked(state)) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }
  const markCompleteButton = document.getElementById("mark-complete");
  const runtimeOutput = document.getElementById("runtime-output");
  const runtimeBadge = document.getElementById("runtime-badge");
  const runtimeDetailTag = document.getElementById("runtime-detail-tag");
  const runtimeGuidance = document.getElementById("runtime-guidance");

  document.getElementById("lesson-title").textContent = lesson.title;
  document.getElementById("lesson-description").textContent = lesson.description;
  document.querySelector(".quiz-panel h3").textContent = `${lesson.quiz.length} Quick Checks`;
  document.getElementById("lesson-link").href = window.JavaJourney.lessonHref("lessons.html", lesson.id);
  document.getElementById("project-link").href = window.JavaJourney.lessonHref("projects.html", lesson.id);
  document.getElementById("challenge-title").textContent = lesson.challenge.title;
  document.getElementById("challenge-prompt").textContent = `${lesson.title} topic challenge`;
  document.getElementById("task-description").textContent = lesson.challenge.prompt;
  document.getElementById("task-hint").textContent = lesson.challenge.hint;
  document.getElementById("check-list").innerHTML = lesson.challenge.checks.map((item) => `<li>${item}</li>`).join("");
  document.getElementById("code-editor").value = lesson.challenge.starterCode;
  document.getElementById("output-code").textContent = lesson.outputPrediction.code;
  document.getElementById("output-message").textContent = "Read the code and predict exactly what the console shows.";
  document.getElementById("output-inline-feedback").textContent = "Submit your answer to see whether it is correct.";
  document.getElementById("bug-prompt").textContent = lesson.bugFix.prompt;
  document.getElementById("buggy-code").textContent = lesson.bugFix.code;
  document.getElementById("error-explanation").textContent = lesson.bugFix.explanation;
  document.getElementById("bug-answer-reveal").textContent = `Accepted fix: ${lesson.bugFix.accepted[0]}`;
  document.getElementById("match-message").textContent = "Select a concept, then choose the matching code.";
  document.getElementById("feedback-message").textContent = "Write or modify code, then run the checker.";
  document.getElementById("bug-message").textContent = "Describe the fix in your own words, then check it.";

  let selectedMatch = null;
  let matched = new Set();
  const practiceState = {
    quiz: new Array(lesson.quiz.length).fill(null),
    output: "idle",
    bug: "idle",
    challenge: "idle",
    match: "idle",
    unlockedStep: 1
  };
  const interactiveSelectors = "button, textarea, input";

  function buildPracticeMastery() {
    const quizCorrect = practiceState.quiz.filter((value) => value === true).length;
    const quizScore = lesson.quiz.length ? Math.round((quizCorrect / lesson.quiz.length) * 40) : 0;
    const outputScore = practiceState.output === "correct" ? 15 : 0;
    const matchScore = practiceState.match === "correct" ? 15 : 0;
    const bugScore = practiceState.bug === "correct" ? 15 : 0;
    const challengeScore = practiceState.challenge === "correct" ? 15 : 0;
    return {
      score: quizScore + outputScore + matchScore + bugScore + challengeScore,
      quizCorrect,
      quizTotal: lesson.quiz.length,
      output: practiceState.output,
      match: practiceState.match,
      bug: practiceState.bug,
      challenge: practiceState.challenge
    };
  }

  async function persistPracticeMastery() {
    try {
      state = await window.JavaJourney.savePracticeMastery(lesson.id, buildPracticeMastery());
    } catch {
      // Keep the practice flow usable even if mastery persistence fails.
    }
  }

  function setBadge(id, tone, text) {
    const node = document.getElementById(id);
    node.className = `badge ${tone}`;
    node.textContent = text;
  }

  function refreshCompletionUi() {
    const completed = state.completedLessons.includes(lesson.id);
    markCompleteButton.textContent = completed ? "Topic Completed" : "Mark Topic Complete";
    markCompleteButton.disabled = completed;
    markCompleteButton.classList.toggle("is-complete", completed);
    if (window.JavaJourney.isAssessmentUnlocked(state)) {
      assessmentLink.href = "assessment.html";
      assessmentLink.classList.remove("locked-nav");
    }
  }

  function setInlineFeedback(tone, text) {
    const node = document.getElementById("challenge-inline-feedback");
    node.className = `immediate-feedback ${tone}`;
    node.textContent = text;
  }

  function setOutputInlineFeedback(tone, text) {
    const node = document.getElementById("output-inline-feedback");
    node.className = `immediate-feedback ${tone}`;
    node.textContent = text;
  }

  function setBugInlineFeedback(tone, text) {
    const node = document.getElementById("bug-inline-feedback");
    node.className = `immediate-feedback ${tone}`;
    node.textContent = text;
  }

  function setNextStepMessage(tone, text) {
    const node = document.getElementById("session-next-step");
    node.className = `immediate-feedback ${tone}`;
    node.textContent = text;
  }

  function setRuntimeGuidance(tone, tag, text) {
    runtimeDetailTag.className = `badge ${tone}`;
    runtimeDetailTag.textContent = tag;
    runtimeGuidance.textContent = text;
  }

  function describeRuntimeFeedback(stage, outputText) {
    const lower = String(outputText || "").toLowerCase();
    if (stage === "running") {
      return {
        tone: "neutral",
        tag: "Running",
        text: "The Java runner is compiling and executing your code. Use this console like a quick lab, then compare the output with your expected behavior."
      };
    }
    if (stage === "success") {
      if (!String(outputText || "").trim()) {
        return {
          tone: "success",
          tag: "No output",
          text: "Your code ran successfully without printing anything. Add a `System.out.println(...)` line if you want to inspect values while debugging."
        };
      }
      return {
        tone: "success",
        tag: "Ran cleanly",
        text: "Your program compiled and ran successfully. Compare the console output with the task requirements and then tighten the code if needed."
      };
    }
    if (stage === "compile") {
      if (lower.includes("cannot find symbol")) {
        return {
          tone: "warning",
          tag: "Name issue",
          text: "Java cannot find a variable, method, or class name. Check spelling, capitalization, and whether the name is declared before you use it."
        };
      }
      if (lower.includes("';' expected")) {
        return {
          tone: "warning",
          tag: "Missing semicolon",
          text: "This is a syntax error. Java is expecting a semicolon, so scan the line above the message and the line where the error points."
        };
      }
      if (lower.includes("reached end of file while parsing")) {
        return {
          tone: "warning",
          tag: "Unclosed block",
          text: "A closing brace, quote, or parenthesis is probably missing. Match each opening symbol with its closing partner."
        };
      }
      return {
        tone: "warning",
        tag: "Compile error",
        text: "The program did not compile yet. Start with the first compiler message, fix that line, and then run again because later errors often disappear after the first fix."
      };
    }
    if (stage === "runtime") {
      if (lower.includes("arithmeticexception")) {
        return {
          tone: "error",
          tag: "Math crash",
          text: "The program compiled, but it crashed during execution. This specific error usually means integer math divided by zero."
        };
      }
      if (lower.includes("nullpointerexception")) {
        return {
          tone: "error",
          tag: "Null value",
          text: "The program tried to use an object that has not been created yet. Check whether every object is assigned before you call methods or fields on it."
        };
      }
      return {
        tone: "error",
        tag: "Runtime issue",
        text: "The code compiled, but it crashed while running. Read the exception type first, then inspect the line number in the stack trace."
      };
    }
    return {
      tone: "neutral",
      tag: "Ready",
      text: "Run your code to surface compile errors, runtime crashes, and output guidance in a more helpful way."
    };
  }

  function renderRuntime(tone, lines, guidance = describeRuntimeFeedback("ready", "")) {
    runtimeBadge.className = `badge ${tone}`;
    runtimeBadge.textContent =
      tone === "success" ? "Ran" :
      tone === "error" ? "Error" :
      tone === "warning" ? "Compile" :
      "Ready";
    runtimeOutput.textContent = lines.join("\n");
    setRuntimeGuidance(guidance.tone, guidance.tag, guidance.text);
  }

  function unlockThrough(stepNumber) {
    practiceState.unlockedStep = Math.max(practiceState.unlockedStep, stepNumber);
    updateStepLocks();
  }

  function updateStepLocks() {
    document.querySelectorAll("[data-step]").forEach((panel) => {
      const step = Number(panel.dataset.step);
      const locked = step > practiceState.unlockedStep;
      panel.classList.toggle("locked", locked);
      panel.querySelectorAll(interactiveSelectors).forEach((node) => {
        if (node.id === "mark-complete" || node.id === "project-link" || node.id === "lesson-link") {
          return;
        }
        node.disabled = locked;
      });
      const note = panel.querySelector(".step-lock-note");
      if (note) {
        note.classList.toggle("hidden", !locked);
      }
    });
  }

  function buildPreviewState() {
    return {
      ...state,
      practiceMastery: {
        ...(state.practiceMastery || {}),
        [lesson.id]: buildPracticeMastery()
      }
    };
  }

  function renderSessionSummary() {
    const previewState = buildPreviewState();
    const masterySummary = window.JavaJourney.getMasterySummary(previewState);
    const liveScore = window.JavaJourney.getTopicMastery(previewState, lesson.id);
    const completedChecks = practiceState.quiz.filter((value) => value === true).length;
    const missedQuiz = practiceState.quiz
      .map((value, index) => (value === false ? lesson.quiz[index].question : null))
      .filter(Boolean);
    const reviewAreas = [];

    if (missedQuiz.length) {
      reviewAreas.push(`Quiz misconceptions: ${missedQuiz[0]}`);
    }
    if (practiceState.output === "incorrect") {
      reviewAreas.push("Output prediction still needs work.");
    }
    if (practiceState.bug === "incorrect") {
      reviewAreas.push("Bug fixing explanation needs another pass.");
    }
    if (practiceState.challenge === "incorrect") {
      reviewAreas.push("Coding challenge checks are still failing.");
    }

    let strongest = "Start the practice steps";
    let strongestCopy = "We will update this as the student works through the topic.";

    if (practiceState.challenge === "correct") {
      strongest = "Hands-on coding";
      strongestCopy = "The student passed the topic challenge checks.";
    } else if (practiceState.bug === "correct") {
      strongest = "Debugging";
      strongestCopy = "The student correctly identified the broken Java snippet.";
    } else if (practiceState.output === "correct") {
      strongest = "Output prediction";
      strongestCopy = "The student can trace what the code prints.";
    } else if (completedChecks > 0) {
      strongest = `Quick checks: ${completedChecks} / ${lesson.quiz.length}`;
      strongestCopy = "The student is building recall on the core lesson ideas.";
    }

    document.getElementById("session-strength").textContent = strongest;
    document.getElementById("session-strength-copy").textContent = strongestCopy;
    document.getElementById("session-review").textContent = reviewAreas[0] || "Nothing flagged yet";
    document.getElementById("session-review-copy").textContent = reviewAreas.length > 1
      ? reviewAreas.slice(1).join(" ")
      : reviewAreas.length === 1
        ? `Common mistake reminder: ${lesson.mistakes[0]}`
        : "Mistakes and missed checks will be summarized here.";

    if (practiceState.unlockedStep === 1) {
      setNextStepMessage("neutral", "Start with Step 1. Submit your quiz answers to unlock the next task.");
    } else if (practiceState.unlockedStep === 2) {
      setNextStepMessage(
        practiceState.output === "incorrect" ? "error" : "neutral",
        practiceState.output === "incorrect"
          ? "Step 2 is unlocked, and output prediction needs another look. Trace the code line by line."
          : "Step 2 is unlocked. Submit your output prediction to continue into concept pairing."
      );
    } else if (practiceState.unlockedStep === 3) {
      setNextStepMessage(
        practiceState.match === "incorrect" ? "error" : "neutral",
        practiceState.match === "incorrect"
          ? "Step 3 is unlocked. Match each concept to the exact Java pattern it represents."
          : "Step 3 is unlocked. Finish the matching task to open debugging."
      );
    } else if (practiceState.unlockedStep === 4) {
      setNextStepMessage(
        practiceState.bug === "incorrect" ? "error" : "neutral",
        practiceState.bug === "incorrect"
          ? "Step 4 is unlocked. Use the error explanation to refine your fix."
          : "Step 4 is unlocked. Submit the bug fix to open the coding challenge."
      );
    } else {
      setNextStepMessage(
        practiceState.challenge === "incorrect" ? "error" : "success",
        practiceState.challenge === "incorrect"
        ? "The coding challenge is open. Focus on the checklist items that are still failing."
        : "All steps are open. Finish the challenge and mark the topic complete when ready."
      );
    }

    const coachFocus = document.getElementById("coach-focus");
    const coachCopy = document.getElementById("coach-copy");
    const coachAction = document.getElementById("coach-action");
    const coachChipRow = document.getElementById("coach-chip-row");
    let focusTitle = "We are building signal";
    let focusCopy = "The app is waiting for a few more practice signals before it can suggest the best review move.";
    let actionCopy = "Submit the first step to start getting personalized guidance.";

    if (practiceState.challenge === "incorrect") {
      focusTitle = "Turn the failing checks into a checklist";
      focusCopy = "Your blocker is now the coding challenge. Treat each failed requirement as one tiny edit instead of trying to rewrite everything at once.";
      actionCopy = "Best next move: fix one missing check, run Java to inspect output, then rerun the challenge checker.";
    } else if (practiceState.bug === "incorrect") {
      focusTitle = "Use the error explanation as a clue, not the answer";
      focusCopy = lesson.bugFix.explanation;
      actionCopy = "Best next move: rewrite the buggy line in plain English first, then explain what should change in the code.";
    } else if (practiceState.match === "incorrect") {
      focusTitle = "Reconnect the concept to the exact syntax shape";
      focusCopy = "The match task says the idea is not yet attached to the right code pattern. Slow down and look for the smallest distinguishing detail in the snippet.";
      actionCopy = "Best next move: compare the code pattern with the concept wording and look for the single keyword or symbol that makes the match unique.";
    } else if (practiceState.output === "incorrect") {
      focusTitle = "Trace the program line by line";
      focusCopy = "Output prediction is weakest right now. The main skill here is sequencing: what value exists after each line runs?";
      actionCopy = "Best next move: write the variable values on paper after every line, then compare that trace with the console output.";
    } else if (missedQuiz.length) {
      focusTitle = "Tighten the core idea before adding more complexity";
      focusCopy = `One of the quick checks still points to a misconception: ${missedQuiz[0]}`;
      actionCopy = `Best next move: reread the lesson summary and revisit this reminder: ${lesson.mistakes[0]}`;
    } else if (liveScore >= 85) {
      focusTitle = `${lesson.title} is looking strong`;
      focusCopy = `Your live mastery signal for this topic is ${liveScore}%, which means the basics and application tasks are landing well.`;
      actionCopy = masterySummary.weakest && masterySummary.weakest.id !== lesson.id
        ? `Best next move: keep momentum here, then circle back to ${masterySummary.weakest.title}, which is still your weakest practiced topic.`
        : "Best next move: move into the mini project while this topic is still fresh.";
    } else if (liveScore >= 60) {
      focusTitle = "The topic is half-sticking, so one more pass should pay off";
      focusCopy = `Your live mastery signal is ${liveScore}%. The foundations are there, but the topic still needs one cleaner repetition.`;
      actionCopy = "Best next move: finish the coding challenge without revealing the solution, then mark the topic complete only after the checks pass cleanly.";
    }

    coachFocus.textContent = focusTitle;
    coachCopy.textContent = focusCopy;
    coachAction.textContent = actionCopy;
    coachChipRow.innerHTML = [
      `<span class="coach-chip">Live mastery ${liveScore}%</span>`,
      masterySummary.average ? `<span class="coach-chip">Average ${masterySummary.average}%</span>` : "",
      masterySummary.weakest && masterySummary.weakest.id !== lesson.id
        ? `<span class="coach-chip">Review ${masterySummary.weakest.title}</span>`
        : ""
    ].filter(Boolean).join("");
  }

  function renderQuizQuestionState(index) {
    const item = lesson.quiz[index];
    const wrap = document.querySelector(`[data-quiz-index="${index}"]`);
    if (!wrap) return false;

    const selected = wrap.querySelector(`input[name="quiz-${index}"]:checked`);
    const feedback = wrap.querySelector(".quiz-feedback");
    wrap.classList.remove("correct", "incorrect");
    wrap.querySelectorAll(".quiz-option").forEach((node, optionIndex) => {
      node.classList.remove("correct", "incorrect");
      if (selected) {
        if (optionIndex === item.answer) {
          node.classList.add("correct");
        } else if (Number(selected.value) === optionIndex) {
          node.classList.add("incorrect");
        }
      }
    });

    if (!selected) {
      feedback.textContent = "Choose an answer to check this question.";
      feedback.className = "quiz-feedback";
      practiceState.quiz[index] = null;
      return false;
    }

    if (Number(selected.value) === item.answer) {
      wrap.classList.add("correct");
      feedback.textContent = `Correct. ${lesson.concepts[index % lesson.concepts.length]}`;
      feedback.className = "quiz-feedback correct";
      practiceState.quiz[index] = true;
      return true;
    }

    wrap.classList.add("incorrect");
    feedback.textContent = `Not quite. Correct answer: ${item.options[item.answer]}. Common mistake: ${lesson.mistakes[index % lesson.mistakes.length]}`;
    feedback.className = "quiz-feedback incorrect";
    practiceState.quiz[index] = false;
    return false;
  }

  function renderQuiz() {
    const quizList = document.getElementById("quiz-list");
    quizList.innerHTML = "";
    lesson.quiz.forEach((item, index) => {
      const wrap = document.createElement("div");
      wrap.className = "quiz-question";
      wrap.dataset.quizIndex = String(index);
      wrap.innerHTML = `<p><strong>${index + 1}.</strong> ${item.question}</p>`;
      const options = document.createElement("div");
      options.className = "quiz-options";
      item.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        label.innerHTML = `<input type="radio" name="quiz-${index}" value="${optionIndex}"><span>${option}</span>`;
        label.querySelector("input").addEventListener("change", () => {
          renderQuizQuestionState(index);
          updateQuizBadge();
        });
        options.appendChild(label);
      });
      wrap.appendChild(options);
      const feedback = document.createElement("p");
      feedback.className = "quiz-feedback";
      feedback.textContent = "Choose an answer to check this question.";
      wrap.appendChild(feedback);
      quizList.appendChild(wrap);
    });
  }

  function updateQuizBadge() {
    let answered = 0;
    let correct = 0;

    lesson.quiz.forEach((_, index) => {
      const selected = document.querySelector(`input[name="quiz-${index}"]:checked`);
      if (selected) {
        answered += 1;
      }
      if (renderQuizQuestionState(index)) {
        correct += 1;
      }
    });

    const tone = answered === lesson.quiz.length && correct === lesson.quiz.length ? "success" : answered > 0 ? "warning" : "neutral";
    setBadge("quiz-status", tone, `${correct} / ${lesson.quiz.length}`);
    renderSessionSummary();
  }

  function revealQuizAnswers() {
    let correct = 0;
    lesson.quiz.forEach((item, index) => {
      const wrap = document.querySelector(`[data-quiz-index="${index}"]`);
      if (!wrap) return;
      const selected = document.querySelector(`input[name="quiz-${index}"]:checked`);
      wrap.classList.remove("correct", "incorrect");
      wrap.classList.add("correct");
      wrap.querySelectorAll(".quiz-option").forEach((node, optionIndex) => {
        node.classList.remove("correct", "incorrect");
        if (optionIndex === item.answer) {
          node.classList.add("correct");
        }
      });
      const feedback = wrap.querySelector(".quiz-feedback");
      feedback.textContent = `Answer: ${item.options[item.answer]}. ${lesson.concepts[index % lesson.concepts.length]}`;
      feedback.className = "quiz-feedback correct";
      practiceState.quiz[index] = selected ? Number(selected.value) === item.answer : null;
      if (practiceState.quiz[index]) {
        correct += 1;
      }
    });
    setBadge("quiz-status", correct === lesson.quiz.length ? "success" : "warning", `${correct} / ${lesson.quiz.length}`);
    renderSessionSummary();
  }

  function resetQuiz() {
    lesson.quiz.forEach((_, index) => {
      document.querySelectorAll(`input[name="quiz-${index}"]`).forEach((node) => {
        node.checked = false;
      });
      const wrap = document.querySelector(`[data-quiz-index="${index}"]`);
      if (!wrap) return;
      wrap.classList.remove("correct", "incorrect");
      wrap.querySelectorAll(".quiz-option").forEach((node) => node.classList.remove("correct", "incorrect"));
      const feedback = wrap.querySelector(".quiz-feedback");
      feedback.textContent = "Choose an answer to check this question.";
      feedback.className = "quiz-feedback";
      practiceState.quiz[index] = null;
    });
    setBadge("quiz-status", "neutral", `0 / ${lesson.quiz.length}`);
    renderSessionSummary();
  }

  function renderMatches() {
    const terms = document.getElementById("match-terms");
    const snippets = document.getElementById("match-snippets");
    terms.innerHTML = "";
    snippets.innerHTML = "";

    lesson.matchPairs.forEach((pair) => {
      const button = document.createElement("button");
      button.className = "match-item";
      if (selectedMatch === pair.id) button.classList.add("selected");
      if (matched.has(pair.id)) {
        button.classList.add("matched");
        button.disabled = true;
      }
      button.textContent = pair.prompt;
      button.addEventListener("click", () => {
        selectedMatch = pair.id;
        renderMatches();
      });
      terms.appendChild(button);
    });

    [...lesson.matchPairs].sort((a, b) => a.prompt.localeCompare(b.prompt)).forEach((pair) => {
      const button = document.createElement("button");
      button.className = "match-item";
      if (matched.has(pair.id)) {
        button.classList.add("matched");
        button.disabled = true;
      }
      button.innerHTML = `<code>${pair.snippet}</code>`;
      button.addEventListener("click", () => {
        if (!selectedMatch || matched.has(pair.id)) return;
        if (selectedMatch === pair.id) {
          matched.add(pair.id);
          selectedMatch = null;
          practiceState.match = matched.size === lesson.matchPairs.length ? "correct" : "partial";
          setBadge("match-badge", "success", matched.size === lesson.matchPairs.length ? "Done" : "Correct");
          document.getElementById("match-message").textContent = matched.size === lesson.matchPairs.length ? "All matches completed." : "Correct match. Keep going.";
          if (matched.size === lesson.matchPairs.length) {
            unlockThrough(4);
          }
        } else {
          practiceState.match = "incorrect";
          setBadge("match-badge", "warning", "Retry");
          document.getElementById("match-message").textContent = "That snippet belongs to a different concept.";
        }
        renderSessionSummary();
        renderMatches();
        persistPracticeMastery();
      });
      snippets.appendChild(button);
    });
  }

  renderQuiz();
  renderMatches();

  document.getElementById("check-quiz").addEventListener("click", () => {
    updateQuizBadge();
    unlockThrough(2);
    persistPracticeMastery();
  });

  document.getElementById("show-quiz-answers").addEventListener("click", () => {
    revealQuizAnswers();
    persistPracticeMastery();
  });

  document.getElementById("reset-quiz").addEventListener("click", () => {
    resetQuiz();
    persistPracticeMastery();
  });

  document.getElementById("submit-output").addEventListener("click", () => {
    const expected = lesson.outputPrediction.answer.trim();
    const actual = document.getElementById("output-answer").value.trim();
    const outputAnswer = document.getElementById("output-answer");
    if (expected === actual) {
      setBadge("output-badge", "success", "Correct");
      document.getElementById("output-message").textContent = "Nice prediction. Your output matches exactly.";
      setOutputInlineFeedback("success", "Correct. Your predicted output matches.");
      outputAnswer.classList.remove("field-error");
      practiceState.output = "correct";
    } else {
      setBadge("output-badge", "error", "Incorrect");
      document.getElementById("output-message").textContent = "Your prediction does not match.";
      setOutputInlineFeedback("error", "Incorrect. Compare your answer with the expected output below.");
      outputAnswer.classList.add("field-error");
      outputAnswer.focus();
      practiceState.output = "incorrect";
    }
    unlockThrough(3);
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("check-output-answer").addEventListener("click", () => {
    setBadge("output-badge", "warning", "Shown");
    document.getElementById("output-message").textContent = `Expected output:\n${lesson.outputPrediction.answer}`;
    setOutputInlineFeedback("neutral", "Answer revealed. Compare it with your prediction and try the next one.");
  });

  document.getElementById("reset-output").addEventListener("click", () => {
    document.getElementById("output-answer").value = "";
    document.getElementById("output-answer").classList.remove("field-error");
    document.getElementById("output-message").textContent = "Read the code and predict exactly what the console shows.";
    setBadge("output-badge", "neutral", "Waiting");
    setOutputInlineFeedback("neutral", "Submit your answer to see whether it is correct.");
    practiceState.output = "idle";
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("reset-match").addEventListener("click", () => {
    selectedMatch = null;
    matched = new Set();
    practiceState.match = "idle";
    setBadge("match-badge", "neutral", "Ready");
    document.getElementById("match-message").textContent = "Select a concept, then choose the matching code.";
    renderSessionSummary();
    renderMatches();
    persistPracticeMastery();
  });

  document.getElementById("submit-bug-fix").addEventListener("click", () => {
    const bugFix = document.getElementById("bug-fix");
    const answer = bugFix.value.toLowerCase();
    const valid = lesson.bugFix.accepted.some((item) => answer.includes(item.toLowerCase()));
    if (valid) {
      setBadge("bug-badge", "success", "Fixed");
      document.getElementById("bug-message").textContent = "Correct. You identified the issue.";
      setBugInlineFeedback("success", "Correct. Your fix matches an accepted answer.");
      bugFix.classList.remove("field-error");
      practiceState.bug = "correct";
    } else {
      setBadge("bug-badge", "error", "Incorrect");
      document.getElementById("bug-message").textContent = "Not quite. Use the error explanation to refine the fix.";
      setBugInlineFeedback("error", "Incorrect. Revise your fix or reveal the answer.");
      bugFix.classList.add("field-error");
      bugFix.focus();
      practiceState.bug = "incorrect";
    }
    unlockThrough(5);
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("check-bug-answer").addEventListener("click", () => {
    setBadge("bug-badge", "warning", "Shown");
    document.getElementById("bug-message").textContent = "Review the accepted fix, then try to explain why it works.";
    setBugInlineFeedback("neutral", "Answer revealed. Compare it with your explanation.");
    document.getElementById("bug-answer-reveal").classList.remove("hidden");
  });

  document.getElementById("reset-bug-fix").addEventListener("click", () => {
    document.getElementById("bug-fix").value = "";
    document.getElementById("bug-fix").classList.remove("field-error");
    document.getElementById("bug-answer-reveal").classList.add("hidden");
    document.getElementById("bug-message").textContent = "Describe the fix in your own words, then check it.";
    setBadge("bug-badge", "neutral", "Unfixed");
    setBugInlineFeedback("neutral", "Submit your fix to see whether it is correct.");
    practiceState.bug = "idle";
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("run-check").addEventListener("click", () => {
    const editor = document.getElementById("code-editor");
    const code = editor.value;
    const validators = {
      variables: [/String\s+studentName\s*=\s*"Nia"\s*;/, /int\s+modules\s*=\s*4\s*;/, /System\.out\.println\s*\(\s*studentName\s*\+\s*" takes "\s*\+\s*modules\s*\+\s*" modules"\s*\)\s*;/],
      "if-statements": [/if\s*\(\s*grade\s*>=\s*80\s*\)/, /System\.out\.println\s*\(\s*"Eligible"\s*\)\s*;/, /System\.out\.println\s*\(\s*"Not eligible"\s*\)\s*;/],
      loops: [/for\s*\(/, /i\s*\+\+/, /System\.out\.println\s*\(\s*i\s*\)\s*;/],
      methods: [/public\s+static\s+void\s+showTip\s*\(\s*\)/, /System\.out\.println\s*\(\s*"Practice daily"\s*\)\s*;/, /showTip\s*\(\s*\)\s*;/],
      arrays: [/String\[\]\s+snacks/, /snacks\s*\[\s*1\s*\]/],
      objects: [/String\s+title\s*=\s*"Algorithms"\s*;/, /new\s+Book\s*\(\s*\)/, /\w+\.title/],
      arraylist: [/import\s+java\.util\.ArrayList\s*;/, /ArrayList<String>\s+books/, /books\.get\s*\(\s*0\s*\)/],
      inheritance: [/class\s+Taxi\s+extends\s+Vehicle/, /String\s+type\s*=\s*"Car"\s*;/, /\w+\.type/],
      exceptions: [/try\s*\{/, /catch\s*\(\s*ArithmeticException\s+\w+\s*\)/, /"Math error"/]
    };
    const checks = validators[lesson.id] || [];
    const failed = checks.some((pattern) => !pattern.test(code));
    if (!failed) {
      setBadge("feedback-badge", "success", "Passed");
      document.getElementById("feedback-message").textContent = "Your solution matches this topic's checks.";
      document.getElementById("feedback-list").innerHTML = "<li>You can mark this topic complete and move on.</li>";
      setInlineFeedback("success", "Passed. Your code meets this topic's required checks.");
      editor.classList.remove("field-error");
      practiceState.challenge = "correct";
    } else {
      setBadge("feedback-badge", "error", "Fix needed");
      document.getElementById("feedback-message").textContent = "A few checks are still failing.";
      document.getElementById("feedback-list").innerHTML = lesson.challenge.checks.map((item) => `<li>${item}</li>`).join("");
      setInlineFeedback("error", "Fix needed. Check the requirements below and update your code before moving on.");
      editor.classList.add("field-error");
      editor.focus();
      practiceState.challenge = "incorrect";
    }
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("show-solution").addEventListener("click", () => {
    document.getElementById("code-editor").value = lesson.challenge.solution;
    setBadge("feedback-badge", "success", "Shown");
    document.getElementById("feedback-message").textContent = "Review the solution, then try rewriting it from memory.";
    setInlineFeedback("neutral", "Solution loaded. Study it, then try typing it again from memory.");
    document.getElementById("code-editor").classList.remove("field-error");
    persistPracticeMastery();
  });

  document.getElementById("reset-code").addEventListener("click", () => {
    document.getElementById("code-editor").value = lesson.challenge.starterCode;
    document.getElementById("code-editor").classList.remove("field-error");
    document.getElementById("feedback-list").innerHTML = "";
    document.getElementById("feedback-message").textContent = "Write or modify code, then run the checker.";
    setBadge("feedback-badge", "neutral", "Waiting");
    setInlineFeedback("neutral", "Run the checker to see what still needs fixing.");
    renderRuntime("neutral", ["Run your Java code to see real compile or console output here."]);
    practiceState.challenge = "idle";
    renderSessionSummary();
    persistPracticeMastery();
  });

  document.getElementById("run-java").addEventListener("click", async () => {
    const code = document.getElementById("code-editor").value;
    renderRuntime("neutral", ["> Running Java code..."], describeRuntimeFeedback("running", ""));
    try {
      const result = await window.JavaJourney.runJavaCode(code);
      if (result.ok) {
        renderRuntime("success", [
          "> Java execution complete.",
          result.stdout ? result.stdout.trimEnd() : "(no console output)"
        ], describeRuntimeFeedback("success", result.stdout));
      } else {
        const stage = result.stage === "compile" ? "compile" : "runtime";
        renderRuntime(result.stage === "compile" ? "warning" : "error", [
          `> ${result.stage === "compile" ? "Compilation error" : "Runtime issue"}`,
          (result.stderr || result.stdout || "Java did not return any output.").trim()
        ], describeRuntimeFeedback(stage, result.stderr || result.stdout || ""));
      }
    } catch (error) {
      renderRuntime("error", [
        "> Java runner unavailable.",
        error.message || "We could not run Java right now."
      ], {
        tone: "error",
        tag: "Unavailable",
        text: "The Java runner could not be reached. Keep working in the editor, or restart the app server before trying again."
      });
    }
  });

  document.getElementById("mark-complete").addEventListener("click", async () => {
    try {
      state = await window.JavaJourney.markLessonComplete(lesson.id);
      refreshCompletionUi();
      setBadge("feedback-badge", "success", "Saved");
      document.getElementById("feedback-message").textContent = "Topic marked complete.";
      setInlineFeedback("success", "Topic saved as complete. Progress will appear on the dashboard and progress page.");
      renderSessionSummary();
    } catch (error) {
      setBadge("feedback-badge", "error", "Save failed");
      document.getElementById("feedback-message").textContent = error.message || "Could not save completion right now.";
      setInlineFeedback("error", "We could not save this topic yet. Please try again.");
    }
  });

  refreshCompletionUi();
  renderRuntime(
    "neutral",
    ["Run your Java code to see real compile or console output here."],
    describeRuntimeFeedback("ready", "")
  );
  renderSessionSummary();
  updateStepLocks();
})();

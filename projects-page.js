(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }
  const lesson = window.JavaJourney.getActiveLessonFromUrl();
  const challenge = lesson.challenge || {};
  const draftKey = `java-journey-project-draft:${lesson.id}`;
  await window.JavaJourney.setActiveLessonId(lesson.id);
  window.JavaJourney.syncLessonNav(lesson.id);
  window.JavaJourney.initTopbarAccount();

  document.getElementById("lesson-title").textContent = lesson.title;
  document.getElementById("lesson-description").textContent = lesson.description;
  document.getElementById("project-title").textContent = lesson.project.title;
  document.getElementById("project-description").textContent = lesson.project.description;
  document.getElementById("project-steps").innerHTML = lesson.project.steps.map((step) => `<li>${step}</li>`).join("");
  document.getElementById("practice-link").href = window.JavaJourney.lessonHref("practice.html", lesson.id);

  const projectEditor = document.getElementById("project-code-editor");
  const terminalOutput = document.getElementById("project-terminal-output");
  const terminalStatus = document.getElementById("project-terminal-status");
  const summaryBox = document.getElementById("project-check-summary");
  const loadStarterButton = document.getElementById("load-project-starter");
  const runCheckButton = document.getElementById("run-project-check");
  const showSolutionButton = document.getElementById("show-project-solution");
  const resetDraftButton = document.getElementById("reset-project-draft");
  const studioStatus = document.getElementById("project-studio-status");
  const studioCopy = document.getElementById("project-studio-copy");
  const coachTitle = document.getElementById("project-coach-title");
  const coachCopy = document.getElementById("project-coach-copy");

  const state = window.JavaJourney.loadState();
  const assessmentLink = document.getElementById("assessment-link");
  if (!window.JavaJourney.isAssessmentUnlocked(state)) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }
  const list = document.getElementById("lesson-list");
  window.JavaJourney.lessons.forEach((item) => {
    const button = document.createElement("a");
    const unlocked = window.JavaJourney.isUnlocked(state, item.id);
    button.className = "lesson-button nav-link";
    if (item.id === lesson.id) button.classList.add("active");
    if (state.completedLessons.includes(item.id)) button.classList.add("completed");
    if (!unlocked) button.classList.add("locked");
    button.href = unlocked ? window.JavaJourney.lessonHref("projects.html", item.id) : "#";
    button.innerHTML = `<span class="lesson-button-title">${item.title}</span><span class="lesson-button-meta">${item.level} / ${item.duration}</span>`;
    list.appendChild(button);
  });

  function getStoredDraft() {
    try {
      return window.localStorage.getItem(draftKey) || "";
    } catch {
      return "";
    }
  }

  function saveDraft(value) {
    try {
      window.localStorage.setItem(draftKey, value);
    } catch {
      // Ignore storage failures so the editor still works.
    }
  }

  function normalizeLine(line) {
    return line.replace(/\s+/g, " ").trim().toLowerCase();
  }

  function buildRelevantFragments() {
    const starterLines = new Set((challenge.starterCode || "").split("\n").map(normalizeLine).filter(Boolean));
    return (challenge.solution || "")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("//"))
      .filter((line) => !["{", "}"].includes(line))
      .filter((line) => !starterLines.has(normalizeLine(line)))
      .filter((line) => !/^public class\b/.test(line))
      .filter((line) => !/^public static void main\b/.test(line))
      .filter((line, index, lines) => lines.findIndex((item) => normalizeLine(item) === normalizeLine(line)) === index);
  }

  const relevantFragments = buildRelevantFragments();

  function includesFragment(source, fragment) {
    if (!fragment) {
      return false;
    }
    return normalizeLine(source).includes(normalizeLine(fragment));
  }

  function renderTerminal(status, lines) {
    terminalStatus.className = `badge ${status}`;
    terminalStatus.textContent =
      status === "success" ? "Passed" :
      status === "error" ? "Needs Work" :
      status === "warning" ? "Review" :
      "Ready";
    terminalOutput.textContent = lines.join("\n");
  }

  function setSummary(statusClass, html) {
    summaryBox.className = `feedback-panel ${statusClass}`;
    summaryBox.classList.remove("hidden");
    summaryBox.innerHTML = html;
  }

  function setCoach(status, copy, coachHeading, coachText) {
    studioStatus.textContent = status;
    studioCopy.textContent = copy;
    coachTitle.textContent = coachHeading;
    coachCopy.textContent = coachText;
  }

  function loadIntoEditor(value) {
    projectEditor.value = value;
    saveDraft(value);
  }

  function evaluateProject(code) {
    const results = (challenge.checks || []).map((label, index) => {
      const fragment = relevantFragments[index] || "";
      return {
        label,
        passed: includesFragment(code, fragment),
        fragment
      };
    });
    const passedCount = results.filter((item) => item.passed).length;
    return {
      results,
      passedCount,
      total: results.length,
      passed: results.length > 0 && passedCount === results.length
    };
  }

  function printWelcome() {
    renderTerminal("neutral", [
      `> ${lesson.project.title} workspace ready`,
      `> Topic: ${lesson.title}`,
      `> Use Load Starter to begin, then Run Check for guided feedback.`,
      `> Checks in this project: ${(challenge.checks || []).join(" | ")}`
    ]);
    setCoach(
      "Guided build",
      "Start from the scaffold, pass the checks one by one, and only reveal the solution when you are truly blocked.",
      "Build in tiny passes",
      "Treat each project requirement as one small win. The cleanest path is usually starter code, one edit, one check, then repeat."
    );
    summaryBox.classList.add("hidden");
    summaryBox.innerHTML = "";
  }

  loadIntoEditor(getStoredDraft() || challenge.starterCode || challenge.solution || "");
  printWelcome();

  projectEditor.addEventListener("input", () => {
    saveDraft(projectEditor.value);
  });

  loadStarterButton.addEventListener("click", () => {
    loadIntoEditor(challenge.starterCode || "");
    renderTerminal("neutral", [
      `> Starter code loaded for ${lesson.title}.`,
      "> Build the project step by step, then run the guided check."
    ]);
    setCoach(
      "Starter loaded",
      "You are back on the scaffold for this project.",
      "Add one requirement at a time",
      "The best move now is to implement the smallest missing requirement first, then rerun the project check."
    );
    summaryBox.classList.add("hidden");
  });

  showSolutionButton.addEventListener("click", () => {
    loadIntoEditor(challenge.solution || challenge.starterCode || "");
    renderTerminal("warning", [
      `> Solution loaded for ${lesson.title}.`,
      "> Read through it carefully, then change variable names or values and make it your own."
    ]);
    setSummary(
      "neutral",
      `<p><strong>Solution opened.</strong> Use it as a walkthrough, then rewrite it from memory to lock the idea in.</p>`
    );
    setCoach(
      "Solution mode",
      "The full answer is visible now, so switch from building to analyzing.",
      "Study the shape, then retype from memory",
      "Read the solution once, close it mentally, and then rewrite it with small personal changes so the code becomes yours."
    );
  });

  resetDraftButton.addEventListener("click", () => {
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Ignore storage failures so the editor still resets.
    }
    loadIntoEditor(challenge.starterCode || "");
    renderTerminal("neutral", [
      "> Draft reset.",
      "> You are back to the starter workspace for this topic."
    ]);
    setCoach(
      "Reset draft",
      "The workspace is back at the scaffold for a clean restart.",
      "Restart with the clearest missing piece",
      "Pick the easiest requirement first so you get momentum back quickly."
    );
    summaryBox.classList.add("hidden");
  });

  runCheckButton.addEventListener("click", () => {
    const code = projectEditor.value;
    const evaluation = evaluateProject(code);
    const lines = [
      `> Running guided project check for ${lesson.title}...`,
      ...evaluation.results.map((item) => `${item.passed ? "[PASS]" : "[MISS]"} ${item.label}`)
    ];

    if (evaluation.passed) {
      lines.push("> Project check passed. Nice work.");
      renderTerminal("success", lines);
      setCoach(
        "Project passed",
        "The guided checks all passed for this topic project.",
        "Now make it your own",
        "Try renaming variables, changing values, or adding one small extra feature so the code stops feeling copied and starts feeling understood."
      );
      setSummary(
        "success",
        `<p><strong>${evaluation.passedCount}/${evaluation.total} checks passed.</strong> Your project draft covers the core requirements for this topic.</p>`
      );
      return;
    }

    lines.push("> Review the missing checks, then update your code and run the check again.");
    renderTerminal("error", lines);

    const missingList = evaluation.results
      .filter((item) => !item.passed)
      .map((item) => `<li>${item.label}</li>`)
      .join("");

    setSummary(
      "error",
      `<p><strong>${evaluation.passedCount}/${evaluation.total} checks passed.</strong> Focus on these project requirements next:</p><ul class="feedback-list">${missingList}</ul><p>${challenge.hint || "Use the project steps and the lesson example to guide your next edit."}</p>`
    );
    const nextMiss = evaluation.results.find((item) => !item.passed);
    setCoach(
      "Needs work",
      `${evaluation.passedCount} of ${evaluation.total} project checks are passing right now.`,
      nextMiss ? `Fix "${nextMiss.label}" next` : "One more pass needed",
      nextMiss
        ? `Treat "${nextMiss.label}" as the next small edit. Once that one passes, rerun the check before touching anything else.`
        : "Use the missing checks as a queue and clear them one at a time."
    );
  });
})();

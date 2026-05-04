(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }

  const state = window.JavaJourney.loadState();
  window.JavaJourney.initTopbarAccount();
  const unlocked = window.JavaJourney.isAssessmentUnlocked(state);
  const assessment = window.finalAssessment;
  const navLink = document.getElementById("assessment-nav-link");
  const reviewHref = window.JavaJourney.getAppConfig().reviewUrl || window.JavaJourney.getAppConfig().supportUrl || "support.html";

  if (!unlocked) {
    navLink.classList.add("locked-nav");
    navLink.href = "#";
    document.getElementById("assessment-locked").classList.remove("hidden");
    document.getElementById("assessment-lock-copy").textContent = `${state.completedLessons.length} of ${window.JavaJourney.lessons.length} lessons completed`;
    return;
  }

  document.getElementById("assessment-open").classList.remove("hidden");
  document.getElementById("assessment-title").textContent = assessment.title;
  document.getElementById("assessment-description").textContent = assessment.description;
  document.getElementById("passing-score").textContent = `${assessment.passingScore}%`;
  document.getElementById("assessment-score-chip").textContent = `Best ${state.assessmentBestScore || 0}%`;
  document.getElementById("assessment-review-link").href = reviewHref;

  const answers = {
    mcq: new Array(assessment.multipleChoice.length).fill(null),
    fill: new Array(assessment.fillInCode.length).fill(""),
    match: new Array(assessment.match.length).fill("")
  };

  function updateProgress() {
    const answeredMcq = answers.mcq.filter((value) => value !== null).length;
    const answeredFill = answers.fill.filter((value) => value.trim()).length;
    const answeredMatch = answers.match.filter((value) => value).length;
    const totalAnswered = answeredMcq + answeredFill + answeredMatch;
    document.getElementById("assessment-progress").textContent = `${totalAnswered} / 30`;
  }

  function renderMcq() {
    const list = document.getElementById("assessment-mcq-list");
    list.innerHTML = "";
    assessment.multipleChoice.forEach((item, index) => {
      const wrap = document.createElement("div");
      wrap.className = "quiz-question";
      wrap.innerHTML = `<p><strong>${index + 1}.</strong> ${item.prompt}</p>`;
      const options = document.createElement("div");
      options.className = "quiz-options";
      item.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        label.innerHTML = `<input type="radio" name="assessment-mcq-${index}" value="${optionIndex}"><span>${option}</span>`;
        const input = label.querySelector("input");
        input.addEventListener("change", () => {
          answers.mcq[index] = Number(input.value);
          updateProgress();
        });
        options.appendChild(label);
      });
      wrap.appendChild(options);
      list.appendChild(wrap);
    });
  }

  function renderFill() {
    const list = document.getElementById("assessment-fill-list");
    list.innerHTML = "";
    assessment.fillInCode.forEach((item, index) => {
      const wrap = document.createElement("div");
      wrap.className = "quiz-question";
      wrap.innerHTML = `
        <p><strong>${index + 11}.</strong> ${item.prompt}</p>
        <pre class="code-sample small-sample"><code>${item.starter}</code></pre>
        <label class="mini-label" for="fill-answer-${index}">Your code fill</label>
        <input id="fill-answer-${index}" class="field-input" placeholder="Type the missing code">
      `;
      const input = wrap.querySelector("input");
      input.addEventListener("input", () => {
        answers.fill[index] = input.value;
        updateProgress();
      });
      list.appendChild(wrap);
    });
  }

  function renderMatch() {
    const list = document.getElementById("assessment-match-list");
    list.innerHTML = "";
    assessment.match.forEach((item, index) => {
      const wrap = document.createElement("div");
      wrap.className = "quiz-question";
      wrap.innerHTML = `
        <p><strong>${index + 21}.</strong> ${item.prompt}</p>
        <label class="mini-label" for="match-answer-${index}">Choose the matching code</label>
        <select id="match-answer-${index}" class="field-input">
          <option value="">Select one</option>
          ${item.options.map((option, optionIndex) => `<option value="${optionIndex}">${option.replace(/"/g, "&quot;")}</option>`).join("")}
        </select>
      `;
      const select = wrap.querySelector("select");
      select.addEventListener("change", () => {
        answers.match[index] = select.value;
        updateProgress();
      });
      list.appendChild(wrap);
    });
  }

  function scoreAssessment() {
    let correct = 0;
    const review = [];
    let mcqCorrect = 0;
    let fillCorrect = 0;
    let matchCorrect = 0;

    assessment.multipleChoice.forEach((item, index) => {
      if (answers.mcq[index] === item.answer) {
        correct += 1;
        mcqCorrect += 1;
      } else {
        review.push(`Question ${index + 1}: ${item.explanation}`);
      }
    });

    assessment.fillInCode.forEach((item, index) => {
      const normalized = answers.fill[index].trim().toLowerCase();
      const valid = item.accepted.some((value) => normalized === value.toLowerCase());
      if (valid) {
        correct += 1;
        fillCorrect += 1;
      } else {
        review.push(`Question ${index + 11}: ${item.explanation}`);
      }
    });

    assessment.match.forEach((item, index) => {
      if (Number(answers.match[index]) === item.answer) {
        correct += 1;
        matchCorrect += 1;
      } else {
        review.push(`Question ${index + 21}: ${item.explanation}`);
      }
    });

    const percent = Math.round((correct / 30) * 100);
    return { correct, percent, review, mcqCorrect, fillCorrect, matchCorrect };
  }

  document.getElementById("submit-assessment").addEventListener("click", async () => {
    const {
      correct,
      percent,
      review,
      mcqCorrect,
      fillCorrect,
      matchCorrect
    } = scoreAssessment();
    const passed = percent >= assessment.passingScore;
    const nextState = await window.JavaJourney.saveAssessmentResult(percent);
    const sections = [
      {
        label: "Multiple choice",
        correct: mcqCorrect,
        total: assessment.multipleChoice.length,
        copy: mcqCorrect >= 8
          ? "Core concept recall is looking steady."
          : "This section suggests the lesson facts and vocabulary need one more review pass."
      },
      {
        label: "Fill in code",
        correct: fillCorrect,
        total: assessment.fillInCode.length,
        copy: fillCorrect >= 8
          ? "Syntax fluency is carrying well into short code prompts."
          : "This section suggests the student knows the idea, but the exact Java syntax still needs repetition."
      },
      {
        label: "Match the idea",
        correct: matchCorrect,
        total: assessment.match.length,
        copy: matchCorrect >= 8
          ? "Pattern recognition is strong."
          : "This section suggests the student should keep pairing concepts with their Java code shapes."
      }
    ];
    const weakestSection = sections.reduce((lowest, item) => item.correct < lowest.correct ? item : lowest, sections[0]);
    const strongestSection = sections.reduce((best, item) => item.correct > best.correct ? item : best, sections[0]);

    document.getElementById("assessment-score-chip").textContent = `Best ${nextState.assessmentBestScore}%`;
    document.getElementById("assessment-result-badge").className = `badge ${passed ? "success" : "warning"}`;
    document.getElementById("assessment-result-badge").textContent = `${percent}%`;
    document.getElementById("assessment-result-message").textContent = passed
      ? `Passed. You answered ${correct} of 30 correctly and unlocked the final capstone checkpoint.`
      : `You answered ${correct} of 30 correctly. Review the feedback below and try again.`;
    document.getElementById("assessment-feedback-list").innerHTML = review.length
      ? review.slice(0, 8).map((item) => `<li>${item}</li>`).join("")
      : "<li>Excellent work. You answered every question correctly.</li>";
    document.getElementById("assessment-mcq-score").textContent = `${mcqCorrect} / 10`;
    document.getElementById("assessment-fill-score").textContent = `${fillCorrect} / 10`;
    document.getElementById("assessment-match-score").textContent = `${matchCorrect} / 10`;
    document.getElementById("assessment-mcq-copy").textContent = sections[0].copy;
    document.getElementById("assessment-fill-copy").textContent = sections[1].copy;
    document.getElementById("assessment-match-copy").textContent = sections[2].copy;
    document.getElementById("assessment-diagnostics").classList.remove("hidden");
    const coachNote = document.getElementById("assessment-coach-note");
    coachNote.classList.remove("hidden");
    coachNote.innerHTML = passed
      ? `<strong>Assessment coach:</strong> Strongest section was ${strongestSection.label.toLowerCase()}. The best next move is to protect that strength by revisiting ${weakestSection.label.toLowerCase()} once more before moving on.`
      : `<strong>Assessment coach:</strong> The biggest payoff now is ${weakestSection.label.toLowerCase()}. ${weakestSection.copy}`;
    document.getElementById("assessment-review-panel").classList.remove("hidden");
  });

  renderMcq();
  renderFill();
  renderMatch();
  updateProgress();
})();

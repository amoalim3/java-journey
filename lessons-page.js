(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(ids, value) {
    const list = Array.isArray(ids) ? ids : [ids];
    list.forEach((id) => {
      const el = byId(id);
      if (el) {
        el.textContent = value;
      }
    });
  }

  function setHtml(ids, value) {
    const list = Array.isArray(ids) ? ids : [ids];
    list.forEach((id) => {
      const el = byId(id);
      if (el) {
        el.innerHTML = value;
      }
    });
  }

  function setHref(ids, value) {
    const list = Array.isArray(ids) ? ids : [ids];
    list.forEach((id) => {
      const el = byId(id);
      if (el) {
        el.href = value;
      }
    });
  }

  function setWidth(ids, value) {
    const list = Array.isArray(ids) ? ids : [ids];
    list.forEach((id) => {
      const el = byId(id);
      if (el) {
        el.style.width = value;
      }
    });
  }

  function initTabSet(buttonSelector, panelSelector, buttonKey, panelKey, defaultKey) {
    const buttons = Array.from(document.querySelectorAll(buttonSelector));
    const panels = Array.from(document.querySelectorAll(panelSelector));
    if (!buttons.length || !panels.length) {
      return;
    }

    function setActive(key) {
      buttons.forEach((button) => {
        const isActive = button.dataset[buttonKey] === key;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      panels.forEach((panel) => {
        const isActive = panel.dataset[panelKey] === key;
        panel.classList.toggle("hidden", !isActive);
        panel.hidden = !isActive;
      });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => setActive(button.dataset[buttonKey]));
    });

    setActive(defaultKey);
  }

  function stripInlineCode(text) {
    return String(text || "")
      .replace(/`/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\.$/, "");
  }

  function firstSentence(text) {
    const normalized = String(text || "").trim();
    if (!normalized) {
      return "";
    }
    const parts = normalized.match(/.+?[.!?](\s|$)/);
    return parts ? parts[0].trim() : normalized;
  }

  const lesson = window.JavaJourney.getActiveLessonFromUrl();
  const content = (window.lessonContent || {})[lesson.id] || { summary: "", goals: [], sections: [], recap: "" };
  await window.JavaJourney.setActiveLessonId(lesson.id);
  window.JavaJourney.syncLessonNav(lesson.id);

  const state = window.JavaJourney.loadState();
  const assessmentLink = document.getElementById("assessment-link");
  if (!window.JavaJourney.isAssessmentUnlocked(state)) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }
  const list = document.getElementById("lesson-list");
  const progress = window.JavaJourney.getProgress(state);

  setWidth(["progress-fill"], `${progress}%`);
  setText(["progress-value"], `${progress}%`);
  setText(
    ["progress-copy"],
    state.completedLessons.length === 0
      ? "Choose a lesson to begin."
      : `${state.completedLessons.length} of ${window.JavaJourney.lessons.length} topics completed.`
  );
  setText(["unlocked-count"], String(window.JavaJourney.getUnlockedCount(state)));
  setText(["unlock-copy"], "Complete the current topic to unlock the next one.");

  setText(["lesson-title"], lesson.title);
  setText(["lesson-meta"], `${lesson.level} / ${lesson.duration}`);
  setText(["lesson-description"], lesson.description);
  setText(["lesson-summary"], content.summary);
  setText(["lesson-study-focus"], stripInlineCode(lesson.concepts?.[0] || "Core idea"));
  setText(
    ["lesson-study-focus-copy"],
    firstSentence(content.successChecks?.[0] || content.whyNow || "Hold onto the main idea of the lesson before worrying about syntax details.")
  );
  setText(["lesson-study-risk"], stripInlineCode(lesson.mistakes?.[0] || "Common slip"));
  setText(
    ["lesson-study-risk-copy"],
    firstSentence(content.mixUps?.[0] || "Use this as the main thing to avoid while reading examples and writing code.")
  );
  setText(["lesson-study-bridge"], stripInlineCode(lesson.challenge.title));
  setText(
    ["lesson-study-bridge-copy"],
    `Practice will ask you to apply ${lesson.title.toLowerCase()} through quick checks, debugging, and one tiny coding challenge.`
  );
  setHtml(["lesson-goals"], (content.goals || []).map((item) => `<li>${item}</li>`).join(""));
  setHtml(["concept-list"], lesson.concepts.map((item) => `<li>${item}</li>`).join(""));
  setText(["code-sample"], lesson.example);
  setHtml(
    ["line-explanations"],
    lesson.lineExplanations.map((item) => `<li>${item}</li>`).join("")
  );
  setText(["lesson-recap"], content.recap);
  const spotlightPanel = byId("lesson-spotlight-panel");
  const hasSpotlight = content.whyNow || content.mentalModel || (content.successChecks || []).length || (content.mixUps || []).length;
  if (hasSpotlight) {
    if (spotlightPanel) {
      spotlightPanel.classList.remove("hidden");
    }
    setText(
      ["lesson-why-now"],
      content.whyNow || "This lesson builds the core thinking pattern behind the topic."
    );
    setText(
      ["lesson-mental-model"],
      content.mentalModel || "Use the core syntax as a meaning-first pattern, not just symbols to copy."
    );
    setHtml(
      ["lesson-success-checks"],
      (content.successChecks || []).map((item) => `<li>${item}</li>`).join("")
    );
    setHtml(
      ["lesson-mix-ups"],
      (content.mixUps || []).map((item) => `<li>${item}</li>`).join("")
    );
  }
  setHtml(["lesson-article"], [
    content.workedExample ? `
      <section class="article-section">
        <h4>${content.workedExample.title}</h4>
        ${content.workedExample.intro ? `<p>${content.workedExample.intro}</p>` : ""}
        ${(content.workedExample.steps || []).map((paragraph) => `<p>${paragraph}</p>`).join("")}
        ${content.workedExample.debrief ? `<p>${content.workedExample.debrief}</p>` : ""}
      </section>
    ` : "",
    ...(content.sections || []).map((section) => `
      <section class="article-section">
        <h4>${section.title}</h4>
        ${section.body.map((paragraph) => `<p>${paragraph}</p>`).join("")}
      </section>
    `),
    `
      <section class="article-section article-section-muted">
        <h4>Common Mistakes To Watch For</h4>
        <ul class="concept-list">${lesson.mistakes.map((item) => `<li>${item}</li>`).join("")}</ul>
      </section>
    `
  ].join(""));
  setHref(["practice-link", "practice-link-bottom"], window.JavaJourney.lessonHref("practice.html", lesson.id));
  window.JavaJourney.initTopbarAccount();
  initTabSet("[data-lesson-tab-target]", "[data-lesson-tab-panel]", "lessonTabTarget", "lessonTabPanel", "overview");

  let cardIndex = 0;
  let flipped = false;
  const cueCardSets = [
    {
      card: byId("cue-card"),
      front: byId("cue-card-front"),
      back: byId("cue-card-back"),
      counter: byId("cue-card-counter"),
      prev: byId("prev-card"),
      next: byId("next-card"),
      flip: byId("flip-card")
    }
  ].filter((set) => set.card && set.front && set.back);

  function renderCard() {
    const current = lesson.cueCards[cardIndex];
    cueCardSets.forEach((set) => {
      set.front.textContent = current.front;
      set.back.textContent = current.back;
      if (set.counter) {
        set.counter.textContent = `${cardIndex + 1} / ${lesson.cueCards.length}`;
      }
      set.card.classList.toggle("is-flipped", flipped);
    });
  }

  if (cueCardSets.length) {
    renderCard();

    cueCardSets.forEach((set) => {
      set.prev?.addEventListener("click", () => {
        cardIndex = (cardIndex - 1 + lesson.cueCards.length) % lesson.cueCards.length;
        flipped = false;
        renderCard();
      });

      set.next?.addEventListener("click", () => {
        cardIndex = (cardIndex + 1) % lesson.cueCards.length;
        flipped = false;
        renderCard();
      });

      set.flip?.addEventListener("click", () => {
        flipped = !flipped;
        renderCard();
      });

      set.card.addEventListener("click", () => {
        flipped = !flipped;
        renderCard();
      });
    });
  }

  function bindLineToggle(buttonId, linesId) {
    const toggle = byId(buttonId);
    const lines = byId(linesId);
    if (!toggle || !lines) {
      return;
    }

    toggle.addEventListener("click", () => {
      const hidden = lines.classList.toggle("hidden");
      lines.hidden = hidden;
      toggle.textContent = hidden ? "Show breakdown" : "Hide breakdown";
    });
  }

  bindLineToggle("toggle-lines", "line-explanations");

  window.JavaJourney.lessons.forEach((item) => {
    const unlocked = window.JavaJourney.isUnlocked(state, item.id);
    const button = document.createElement("a");
    button.className = "lesson-button nav-link";
    if (item.id === lesson.id) button.classList.add("active");
    if (state.completedLessons.includes(item.id)) button.classList.add("completed");
    if (!unlocked) button.classList.add("locked");
    button.href = unlocked ? window.JavaJourney.lessonHref("lessons.html", item.id) : "#";
    button.innerHTML = `<span class="lesson-button-title">${item.title}</span><span class="lesson-button-meta">${item.level} / ${item.duration}</span>`;
    list.appendChild(button);
  });
})();

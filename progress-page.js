(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }

  const state = window.JavaJourney.loadState();
  window.JavaJourney.syncLessonNav(state.activeLessonId || window.JavaJourney.lessons[0].id);
  window.JavaJourney.initTopbarAccount();
  const assessmentLink = document.getElementById("assessment-link");
  if (!window.JavaJourney.isAssessmentUnlocked(state)) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }
  const progress = window.JavaJourney.getProgress(state);
  const masterySummary = window.JavaJourney.getMasterySummary(state);

  document.getElementById("progress-fill").style.width = `${progress}%`;
  document.getElementById("progress-value").textContent = `${progress}%`;
  document.getElementById("progress-copy").textContent = `${state.completedLessons.length} of ${window.JavaJourney.lessons.length} topics completed.`;
  document.getElementById("unlocked-count").textContent = String(window.JavaJourney.getUnlockedCount(state));
  document.getElementById("streak-value").textContent = String(state.streak);

  const activeLesson = window.JavaJourney.getLessonById(state.activeLessonId || window.JavaJourney.lessons[0].id);
  const activeIndex = window.JavaJourney.lessons.findIndex((lesson) => lesson.id === activeLesson.id);
  const nextUnlock = window.JavaJourney.lessons[activeIndex + 1];
  document.getElementById("path-topic").textContent = `${activeLesson.title} / ${activeLesson.level}`;
  document.getElementById("path-copy").textContent = activeLesson.description;
  document.getElementById("next-unlock").textContent = nextUnlock ? nextUnlock.title : "Roadmap complete";
  document.getElementById("next-unlock-copy").textContent = nextUnlock
    ? `Finish ${activeLesson.title} to keep moving toward ${nextUnlock.title}.`
    : "You have reached the end of the current Java roadmap.";
  document.getElementById("mastery-average").textContent = `${masterySummary.average}%`;
  document.getElementById("mastery-average-copy").textContent = masterySummary.attemptedCount
    ? `${masterySummary.attemptedCount} topic${masterySummary.attemptedCount === 1 ? "" : "s"} practiced with tracked mastery so far.`
    : "Practice a topic to build a mastery score.";
  document.getElementById("mastery-review-topic").textContent = masterySummary.weakest
    ? `${masterySummary.weakest.title} / ${masterySummary.weakest.score}%`
    : "Nothing flagged";
  document.getElementById("mastery-review-copy").textContent = masterySummary.weakest
    ? "This is currently the weakest practiced topic and is the best candidate for another review session."
    : "Weakest topic signals will appear here once the student practices.";

  const list = document.getElementById("progress-topic-list");
  window.JavaJourney.lessons.forEach((lesson) => {
    const completed = state.completedLessons.includes(lesson.id);
    const unlocked = window.JavaJourney.isUnlocked(state, lesson.id);
    const row = document.createElement("a");
    row.className = "progress-topic-row nav-link";
    row.href = unlocked ? window.JavaJourney.lessonHref("lessons.html", lesson.id) : "#";
    row.innerHTML = `
      <div>
        <p class="mini-label">${lesson.level}</p>
        <h3>${lesson.title}</h3>
        <p class="support-text">${lesson.description}</p>
        <div class="topic-mastery-row">
          <div class="topic-mastery-track"><div class="topic-mastery-fill" style="width:${window.JavaJourney.getTopicMastery(state, lesson.id)}%"></div></div>
          <span class="mini-label topic-mastery-label">${window.JavaJourney.getTopicMastery(state, lesson.id)}% mastery</span>
        </div>
      </div>
      <span class="section-chip ${completed ? "" : unlocked ? "alt-chip" : ""}">${completed ? "Completed" : unlocked ? "Open" : "Locked"}</span>
    `;
    list.appendChild(row);
  });
})();

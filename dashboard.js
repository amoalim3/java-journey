(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }

  const user = window.JavaJourney.getUser();
  const state = window.JavaJourney.loadState();
  const lesson = window.JavaJourney.getLessonById(state.activeLessonId);
  const masterySummary = window.JavaJourney.getMasterySummary(state);
  window.JavaJourney.syncLessonNav(lesson.id);
  window.JavaJourney.initTopbarAccount();
  const assessmentUnlocked = window.JavaJourney.isAssessmentUnlocked(state);

  document.getElementById("streak-value").textContent = String(state.streak);
  document.getElementById("streak-copy").textContent = state.streak === 0 ? "Finish a lesson to start your streak." : "Keep your streak going with one focused session each day.";
  document.getElementById("progress-fill").style.width = `${window.JavaJourney.getProgress(state)}%`;
  document.getElementById("progress-value").textContent = `${window.JavaJourney.getProgress(state)}%`;
  document.getElementById("progress-copy").textContent = state.completedLessons.length === 0 ? "Choose a lesson to begin." : `${state.completedLessons.length} of ${window.JavaJourney.lessons.length} topics completed.`;
  document.getElementById("current-topic-title").textContent = lesson.title;
  document.getElementById("current-topic-meta").textContent = `${lesson.level} / ${lesson.duration}`;
  document.getElementById("current-topic-summary").textContent = lesson.description;
  document.getElementById("hero-topic-title").textContent = lesson.title;
  document.getElementById("hero-topic-copy").textContent = `${lesson.level} topic with an estimated ${lesson.duration} study block.`;

  const lessonIndex = window.JavaJourney.lessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = window.JavaJourney.lessons[lessonIndex + 1];
  document.getElementById("next-topic-title").textContent = nextLesson ? nextLesson.title : "Final topic unlocked";
  if (masterySummary.weakest && masterySummary.weakest.score < 60 && masterySummary.weakest.id !== lesson.id) {
    document.getElementById("next-action").textContent = `Review ${masterySummary.weakest.title}`;
    document.getElementById("next-action-copy").textContent = `Your weakest mastery signal is currently ${masterySummary.weakest.title} at ${masterySummary.weakest.score}%. A short practice pass there would likely improve the overall learning path fastest.`;
  } else {
    document.getElementById("next-action").textContent = state.completedLessons.includes(lesson.id) ? "Open practice or project" : `Continue ${lesson.title}`;
    document.getElementById("next-action-copy").textContent = state.completedLessons.includes(lesson.id)
      ? "You have completed the lesson topic. Reinforce it with practice or move into the mini project."
      : "Stay with the same topic until the lesson and practice both feel comfortable.";
  }
  document.getElementById("mastery-title").textContent = masterySummary.strongest
    ? `${masterySummary.strongest.title} / ${masterySummary.strongest.score}%`
    : "No practice data yet";
  document.getElementById("mastery-copy").textContent = masterySummary.strongest
    ? masterySummary.weakest && masterySummary.weakest.id !== masterySummary.strongest.id
      ? `Strongest practiced topic so far. Keep an eye on ${masterySummary.weakest.title}, which is currently your lowest mastery signal.`
      : `Strongest practiced topic so far. Average mastery across practiced topics is ${masterySummary.average}%.`
    : "Finish a practice session to start building topic mastery signals.";

  document.getElementById("continue-link").href = window.JavaJourney.lessonHref("lessons.html", lesson.id);
  document.getElementById("practice-link").href = window.JavaJourney.lessonHref("practice.html", lesson.id);
  document.getElementById("hub-lessons").href = window.JavaJourney.lessonHref("lessons.html", lesson.id);
  document.getElementById("hub-practice").href = window.JavaJourney.lessonHref("practice.html", lesson.id);
  document.getElementById("hub-projects").href = window.JavaJourney.lessonHref("projects.html", lesson.id);
  const assessmentLink = document.getElementById("assessment-link");
  const hubAssessment = document.getElementById("hub-assessment");
  const assessmentHomeLink = document.getElementById("assessment-home-link");
  if (!assessmentUnlocked) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
    hubAssessment.href = "#";
    hubAssessment.classList.add("locked-card");
    assessmentHomeLink.href = "#";
    assessmentHomeLink.classList.add("locked-nav");
  }
  document.getElementById("assessment-home-status").textContent = assessmentUnlocked ? "Unlocked" : "Locked";
  document.getElementById("assessment-home-copy").textContent = assessmentUnlocked
    ? `Final Assessment is ready. Best score: ${state.assessmentBestScore || 0}%.`
    : `Complete ${window.JavaJourney.lessons.length - state.completedLessons.length} more lesson${window.JavaJourney.lessons.length - state.completedLessons.length === 1 ? "" : "s"} to unlock the Final Assessment.`;

  document.getElementById("complete-day").addEventListener("click", async () => {
    const next = await window.JavaJourney.logDailyStudy();
    document.getElementById("streak-value").textContent = String(next.streak);
    document.getElementById("streak-copy").textContent = "Daily session logged.";
  });
})();

(async () => {
  await window.JavaJourney.bootstrapSession();
  if (!window.JavaJourney.requireAuth()) {
    return;
  }

  const user = window.JavaJourney.getUser();
  const state = window.JavaJourney.loadState();
  const activeLesson = window.JavaJourney.getLessonById(state.activeLessonId || window.JavaJourney.lessons[0].id);
  const activeIndex = window.JavaJourney.lessons.findIndex((lesson) => lesson.id === activeLesson.id);
  const nextLesson = window.JavaJourney.lessons[activeIndex + 1];
  const assessmentUnlocked = window.JavaJourney.isAssessmentUnlocked(state);
  const reviewHref = window.JavaJourney.getAppConfig().reviewUrl || window.JavaJourney.getAppConfig().supportUrl || "support.html";
  const masterySummary = window.JavaJourney.getMasterySummary(state);

  window.JavaJourney.syncLessonNav(activeLesson.id);
  window.JavaJourney.initTopbarAccount();

  const assessmentLink = document.getElementById("assessment-link");
  if (!assessmentUnlocked) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }

  document.getElementById("profile-name").textContent = user?.name || "Student";
  document.getElementById("profile-email").textContent = user?.email || "No email available";
  document.getElementById("profile-provider").textContent = user?.provider === "google" ? "Signed in with Google" : "Signed in with Email";
  document.getElementById("profile-avatar").textContent = (user?.name || "S").trim().charAt(0).toUpperCase();

  document.getElementById("profile-completed").textContent = `${state.completedLessons.length} of ${window.JavaJourney.lessons.length}`;
  document.getElementById("profile-streak").textContent = `${state.streak} day${state.streak === 1 ? "" : "s"}`;
  document.getElementById("profile-assessment-score").textContent = state.assessmentCompleted
    ? `${state.assessmentBestScore || 0}%`
    : "Not attempted";
  document.getElementById("profile-assessment-copy").textContent = assessmentUnlocked
    ? `Final Assessment is unlocked${state.assessmentCompleted ? `, and your best score is ${state.assessmentBestScore || 0}%.` : "."}`
    : `Complete ${window.JavaJourney.lessons.length - state.completedLessons.length} more topic${window.JavaJourney.lessons.length - state.completedLessons.length === 1 ? "" : "s"} to unlock the Final Assessment.`;

  document.getElementById("profile-current-topic").textContent = `${activeLesson.title} / ${activeLesson.level}`;
  document.getElementById("profile-current-topic-copy").textContent = activeLesson.description;
  document.getElementById("profile-next-topic").textContent = nextLesson ? nextLesson.title : "Roadmap complete";
  document.getElementById("profile-next-topic-copy").textContent = nextLesson
    ? `Finish ${activeLesson.title} to keep moving toward ${nextLesson.title}.`
    : "You have completed the full lesson path.";
  document.getElementById("profile-strongest-topic").textContent = masterySummary.strongest
    ? `${masterySummary.strongest.title} / ${masterySummary.strongest.score}%`
    : "Not enough data";
  document.getElementById("profile-strongest-copy").textContent = masterySummary.strongest
    ? `This is the strongest practiced topic on the account right now. Average mastery is ${masterySummary.average}% across practiced topics.`
    : "Practice strength appears here after completed sessions.";
  document.getElementById("profile-review-topic").textContent = masterySummary.weakest
    ? `${masterySummary.weakest.title} / ${masterySummary.weakest.score}%`
    : "Nothing flagged";
  document.getElementById("profile-review-topic-copy").textContent = masterySummary.weakest
    ? "This topic would benefit most from another lesson + practice pass."
    : "The weakest practiced topic will show up here for easy revision planning.";

  document.getElementById("profile-method").textContent = user?.provider === "google" ? "Google" : "Email";
  document.getElementById("profile-status-chip").textContent = state.completedLessons.length === window.JavaJourney.lessons.length ? "Roadmap complete" : "Active learner";
  document.getElementById("profile-saved-state").textContent = state.completedLessons.length > 0 ? "Progress stored" : "Ready to start";
  document.getElementById("profile-review-link").href = reviewHref;

  document.getElementById("profile-continue-link").href = window.JavaJourney.lessonHref("lessons.html", activeLesson.id);
  document.getElementById("profile-progress-link").href = "progress.html";

  const coachLink = document.getElementById("profile-coach-link");
  if (masterySummary.weakest && masterySummary.weakest.score < 60) {
    const reviewLesson = window.JavaJourney.getLessonById(masterySummary.weakest.id);
    document.getElementById("profile-coach-title").textContent = `Review ${reviewLesson.title}`;
    document.getElementById("profile-coach-copy").textContent = `This is your weakest practiced topic at ${masterySummary.weakest.score}% mastery, so it is the highest-value review target right now.`;
    document.getElementById("profile-coach-action").textContent = "Return to guided practice";
    document.getElementById("profile-coach-action-copy").textContent = "Open the practice flow, complete the steps in order, and use the coach notes to tighten the weakest area first.";
    coachLink.href = window.JavaJourney.lessonHref("practice.html", reviewLesson.id);
  } else if (!state.completedLessons.includes(activeLesson.id)) {
    document.getElementById("profile-coach-title").textContent = `Finish ${activeLesson.title}`;
    document.getElementById("profile-coach-copy").textContent = "The best next move is to keep momentum on the current topic while the lesson is still fresh.";
    document.getElementById("profile-coach-action").textContent = "Continue into practice";
    document.getElementById("profile-coach-action-copy").textContent = "Move from reading into hands-on repetition, then mark the topic complete once the challenge feels comfortable.";
    coachLink.href = window.JavaJourney.lessonHref("practice.html", activeLesson.id);
  } else {
    document.getElementById("profile-coach-title").textContent = "Build your next strength";
    document.getElementById("profile-coach-copy").textContent = masterySummary.strongest
      ? `${masterySummary.strongest.title} is currently your strongest practiced topic. Keep the same pace and extend that consistency to the next unlocked lesson.`
      : "You have not built enough mastery signal yet, so the best move is to complete one full lesson-practice-project cycle.";
    document.getElementById("profile-coach-action").textContent = nextLesson ? `Open ${nextLesson.title}` : "Open Final Assessment";
    document.getElementById("profile-coach-action-copy").textContent = nextLesson
      ? "Your current topic is already complete. Step into the next unlocked lesson and keep the study loop moving."
      : "You have reached the end of the guided path. Review the weakest topic once more, then take the final assessment.";
    coachLink.href = nextLesson ? window.JavaJourney.lessonHref("lessons.html", nextLesson.id) : "assessment.html";
  }
})();

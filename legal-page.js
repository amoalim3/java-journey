(async () => {
  await window.JavaJourney.bootstrapSession();
  const user = window.JavaJourney.getUser();
  const nav = document.getElementById("legal-nav");
  const account = document.getElementById("legal-account");
  const assessmentLink = document.getElementById("assessment-link");
  const currentPage = window.location.pathname.split("/").pop() || "support.html";

  if (!user) {
    if (account) {
      account.classList.add("hidden");
    }
    if (nav) {
      nav.innerHTML = `
        <a class="ghost-button nav-link" href="index.html">Sign In</a>
        <a class="ghost-button nav-link" href="privacy.html">Privacy</a>
        <a class="ghost-button nav-link" href="terms.html">Terms</a>
        <a class="ghost-button nav-link" href="support.html">Support</a>
      `;
      nav.querySelectorAll(".nav-link").forEach((node) => {
        const href = node.getAttribute("href");
        node.classList.toggle("active", href === currentPage);
      });
    }
    return;
  }

  const state = window.JavaJourney.loadState();
  const lesson = window.JavaJourney.getLessonById(state.activeLessonId || window.JavaJourney.lessons[0].id);
  window.JavaJourney.syncLessonNav(lesson.id);
  window.JavaJourney.initTopbarAccount();

  if (nav) {
    nav.querySelectorAll(".nav-link").forEach((node) => {
      node.classList.toggle("active", false);
    });
  }

  if (!window.JavaJourney.isAssessmentUnlocked(state) && assessmentLink) {
    assessmentLink.href = "#";
    assessmentLink.classList.add("locked-nav");
  }
})();

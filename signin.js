const form = document.getElementById("sign-in-form");
const message = document.getElementById("sign-in-message");
const googleHelp = document.getElementById("google-signin-help");

function waitForGoogleIdentity(maxAttempts = 30, delayMs = 250) {
  return new Promise((resolve) => {
    let attempts = 0;

    const check = () => {
      if (window.google?.accounts?.id) {
        resolve(true);
        return;
      }

      attempts += 1;
      if (attempts >= maxAttempts) {
        resolve(false);
        return;
      }

      window.setTimeout(check, delayMs);
    };

    check();
  });
}

let googleButtonRendered = false;

async function initGoogleSignIn() {
  const clientId = window.JavaJourney.getGoogleClientId();
  const googleButton = document.getElementById("google-signin-button");

  if (!clientId) {
    googleHelp.textContent = "Add your Google OAuth client ID in config.js to enable Gmail sign-in.";
    return;
  }

  const googleLoaded = await waitForGoogleIdentity();
  if (!googleLoaded) {
    googleHelp.textContent = "Google sign-in could not load right now. You can still use the email form below.";
    return;
  }

  if (!googleButtonRendered) {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const user = await window.JavaJourney.signInWithGoogleCredential(response.credential);
          if (!user) {
            googleHelp.textContent = "Google sign-in failed. Please try again or use email.";
            return;
          }
          message.textContent = `Signed in as ${user.email || user.name}. Opening your dashboard...`;
          window.location.href = "dashboard.html";
        } catch (error) {
          googleHelp.textContent = error.message || "Google sign-in failed. Please try again.";
        }
      }
    });
  }

  googleButton.replaceChildren();

  const buttonWidth = Math.min(Math.max(googleButton.clientWidth || 240, 200), 260);
  window.google.accounts.id.renderButton(googleButton, {
    theme: "outline",
    size: "small",
    shape: "pill",
    width: buttonWidth,
    text: "signin_with",
    logo_alignment: "left"
  });

  googleButtonRendered = true;
  googleHelp.textContent = "Use your Gmail account to continue.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);

  try {
    await window.JavaJourney.signIn({
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      password: String(data.get("password") || "")
    });
    message.textContent = "Signed in. Opening your dashboard...";
    window.location.href = "dashboard.html";
  } catch (error) {
    message.textContent = error.message || "Sign-in failed. Please try again.";
  }
});

window.addEventListener("load", async () => {
  await window.JavaJourney.bootstrapSession();
  if (window.JavaJourney.getUser()) {
    window.location.href = "dashboard.html";
    return;
  }
  await initGoogleSignIn();
});

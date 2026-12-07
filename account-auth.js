function setMessage(element, message, type) {
  element.textContent = message;
  element.classList.toggle("is-error", type === "error");
  element.classList.toggle("is-success", type === "success");
}

function getFriendlyError(error, operation) {
  const message = typeof error?.message === "string" ? error.message.toLowerCase() : "";

  if (message.includes("invalid login credentials")) {
    return "That email and password combination doesn't match an account. Check them and try again.";
  }
  if (message.includes("email not confirmed")) {
    return "Please confirm your email using the link we sent before signing in.";
  }
  if (message.includes("already registered") || message.includes("user already exists")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (message.includes("weak password") || message.includes("password should be")) {
    return "Choose a stronger password and try again.";
  }
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Too many attempts. Wait a moment and try again.";
  }

  return `We couldn't ${operation}. Please check your details and try again.`;
}

export function initializeAccountAuth(supabase, configurationError) {
  const memberLoading = document.querySelector("#member-loading");
  const authContent = document.querySelector("#auth-content");
  const memberDashboard = document.querySelector("#member-dashboard");
  const memberName = document.querySelector("#member-name");
  const memberEmail = document.querySelector("#member-email");
  const memberProfileNote = document.querySelector("#member-profile-note");
  const authMessage = document.querySelector("#auth-message");
  const registerForm = document.querySelector("#register-form");
  const loginForm = document.querySelector("#login-form");
  const logoutButton = document.querySelector("#member-logout");
  const authNavLink = document.querySelector("#auth-nav-link");
  const registerTab = document.querySelector("#register-tab");
  const loginTab = document.querySelector("#login-tab");

  if (
    !memberLoading || !authContent || !memberDashboard || !memberName || !memberEmail ||
    !memberProfileNote ||
    !authMessage || !registerForm || !loginForm || !logoutButton ||
    !registerTab || !loginTab
  ) {
    return;
  }

  function showAuthForm(formToShow) {
    const showRegistration = formToShow === registerForm;
    registerForm.hidden = !showRegistration;
    loginForm.hidden = showRegistration;
    registerTab.classList.toggle("is-active", showRegistration);
    loginTab.classList.toggle("is-active", !showRegistration);
    registerTab.setAttribute("aria-selected", String(showRegistration));
    loginTab.setAttribute("aria-selected", String(!showRegistration));
    setMessage(authMessage, "", "");
  }

  registerTab.addEventListener("click", () => showAuthForm(registerForm));
  loginTab.addEventListener("click", () => showAuthForm(loginForm));

  document.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const passwordInput = document.getElementById(toggle.dataset.passwordToggle);
      if (!passwordInput) return;

      const showPassword = passwordInput.type === "password";
      passwordInput.type = showPassword ? "text" : "password";
      toggle.textContent = showPassword ? "Hide" : "Show";
      toggle.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
      toggle.setAttribute("aria-pressed", String(showPassword));
    });
  });

  if (!supabase) {
    console.error(`Supabase authentication is unavailable: ${configurationError}`);
    memberLoading.hidden = true;
    authContent.hidden = false;
    setMessage(authMessage, "Account sign-in is unavailable right now. Please try again later.", "error");
    document.querySelectorAll(".auth-submit").forEach((button) => {
      button.disabled = true;
    });
    return;
  }

  let profileRequestId = 0;

  function showLoading() {
    memberLoading.hidden = false;
    authContent.hidden = false;
    memberDashboard.hidden = true;
    memberName.textContent = "";
    memberEmail.textContent = "";
    memberProfileNote.hidden = true;
    setMessage(authMessage, "", "");
  }

  function showSignedOut(message = "You're signed out. Sign in or create an account to view your member dashboard.", type = "") {
    memberLoading.hidden = true;
    authContent.hidden = false;
    memberDashboard.hidden = true;
    memberName.textContent = "";
    memberEmail.textContent = "";
    memberProfileNote.hidden = true;

    if (authNavLink) authNavLink.textContent = "Sign in";
    setMessage(authMessage, message, type);
  }

  function showMember(user) {
    const metadata = user.user_metadata || {};
    const fullName = [metadata.full_name, metadata.name]
      .find((value) => typeof value === "string" && value.trim())
      ?.trim() || "";
    const email = typeof user.email === "string" ? user.email.trim() : "";
    const notes = [];

    memberLoading.hidden = true;
    authContent.hidden = true;
    memberDashboard.hidden = false;
    memberName.textContent = fullName || "Not provided in your profile.";
    memberEmail.textContent = email || "No email address is associated with this account.";
    if (!fullName) notes.push("Your full name is missing from your Supabase profile.");
    memberProfileNote.textContent = notes.join(" ");
    memberProfileNote.hidden = notes.length === 0;

    if (authNavLink) authNavLink.textContent = "My account";
    setMessage(authMessage, "", "");
  }

  async function loadAuthenticatedUser(session, requestId) {
    try {
      const { data, error } = await supabase.auth.getUser(session.access_token);
      if (requestId !== profileRequestId) return;

      if (error || !data.user) {
        console.error("Unable to retrieve the authenticated Supabase user.", error || "No user returned.");
        showSignedOut("We couldn't verify your saved sign-in. Please sign in again.", "error");
        return;
      }

      showMember(data.user);
    } catch (error) {
      if (requestId !== profileRequestId) return;
      console.error("Unable to retrieve the authenticated Supabase user.", error);
      showSignedOut("We couldn't verify your saved sign-in. Please sign in again.", "error");
    }
  }

  function handleSessionChange(session) {
    const requestId = ++profileRequestId;
    if (!session) {
      showSignedOut();
      return;
    }

    showLoading();
    window.setTimeout(() => {
      void loadAuthenticatedUser(session, requestId);
    }, 0);
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    handleSessionChange(session);
  });

  async function submitAuthForm(event, mode) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }
    registerTab.disabled = true;
    loginTab.disabled = true;
    setMessage(authMessage, mode === "register" ? "Creating your account…" : "Signing you in…", "");

    try {
      const result = mode === "register"
        ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: String(formData.get("name") || "").trim() } }
        })
        : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        console.error(`Supabase ${mode} failed.`, result.error);
        setMessage(authMessage, getFriendlyError(result.error, mode === "register" ? "create your account" : "sign you in"), "error");
        return;
      }

      if (mode === "register" && !result.data.session) {
        form.reset();
        showAuthForm(loginForm);
        setMessage(authMessage, "Your account was created. Check your email for a confirmation link before signing in.", "success");
        return;
      }

      form.reset();
      setMessage(authMessage, "", "");
    } catch (error) {
      console.error(`Supabase ${mode} request failed.`, error);
      setMessage(authMessage, getFriendlyError(error, mode === "register" ? "create your account" : "sign you in"), "error");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
      registerTab.disabled = false;
      loginTab.disabled = false;
    }
  }

  registerForm.addEventListener("submit", (event) => submitAuthForm(event, "register"));
  loginForm.addEventListener("submit", (event) => submitAuthForm(event, "login"));

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.setAttribute("aria-busy", "true");

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Supabase sign out failed.", error);
        setMessage(authMessage, getFriendlyError(error, "sign you out"), "error");
        return;
      }
      setMessage(authMessage, "You have signed out.", "success");
    } catch (error) {
      console.error("Supabase sign out request failed.", error);
      setMessage(authMessage, getFriendlyError(error, "sign you out"), "error");
    } finally {
      logoutButton.disabled = false;
      logoutButton.removeAttribute("aria-busy");
    }
  });
}

const modal = document.querySelector("#waitlist");
const form = modal.querySelector("form");
const submit = form.querySelector("button[type=submit]");
const confirmation = modal.querySelector('[role="status"]');
const alertLine = form.querySelector('[role="alert"]');
const curriculum = document.querySelector("#curriculum");
const toggle = document.querySelector(".curriculum-toggle");

function setCurriculumOpen(open) {
  curriculum.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.addEventListener("click", () => setCurriculumOpen(curriculum.hidden));

document.querySelector("[data-agenda]").addEventListener("click", () => {
  setCurriculumOpen(true);
  curriculum.focus({ preventScroll: true });
  curriculum.scrollIntoView({ block: "start" });
});

for (const button of document.querySelectorAll("[data-waitlist]")) {
  button.addEventListener("click", () => modal.showModal());
}
for (const button of modal.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => modal.close());
}
modal.addEventListener("click", event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener("close", () => {
  if (!confirmation.hidden) {
    form.reset();
    confirmation.hidden = true;
    form.hidden = false;
    modal.setAttribute("aria-labelledby", "dialog-title");
  }
  alertLine.hidden = true;
});

// A simple form POST lets the browser follow the Apps Script response redirect.
// A readable JSON receipt is required before confirming the signup.
async function writeSignup(url, fields) {
  const request = new AbortController();
  const timer = setTimeout(() => request.abort(), 30000);
  try {
    const response = await fetch(url, {
      method: "POST",
      credentials: "omit",
      body: new URLSearchParams(fields),
      signal: request.signal
    });
    return response.ok && (await response.json()).ok === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const fields = new FormData(form);
  if (fields.get("website")) return;
  submit.disabled = true;
  submit.textContent = "Saving…";
  alertLine.hidden = true;
  try {
    const saved = await writeSignup(form.action, fields);
    if (!saved) {
      alertLine.textContent = "We couldn’t confirm your signup. Please try again or email jordan@anarchydata.com.";
      alertLine.hidden = false;
      return;
    }
    form.hidden = true;
    confirmation.hidden = false;
    modal.setAttribute("aria-labelledby", "confirmed-title");
    if (modal.open) confirmation.querySelector("button").focus();
  } finally {
    submit.textContent = "Join the waitlist";
    submit.disabled = false;
  }
});

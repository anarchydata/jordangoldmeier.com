const modal = document.querySelector("#waitlist");
const form = modal.querySelector("form");
const submit = form.querySelector("button[type=submit]");
const confirmation = modal.querySelector('[role="status"]');
const alertLine = form.querySelector('[role="alert"]');
const curriculum = document.querySelector("#curriculum");
const toggle = document.querySelector(".curriculum-toggle");

toggle.addEventListener("click", () => {
  curriculum.hidden = !curriculum.hidden;
  toggle.setAttribute("aria-expanded", String(!curriculum.hidden));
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

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = "Saving…";
  alertLine.hidden = true;
  try {
    const response = await fetch(form.action, {
      method: "POST",
      credentials: "omit",
      body: new URLSearchParams(new FormData(form)),
      signal: AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      alertLine.textContent = result.error || "Please try again.";
      alertLine.hidden = false;
      return;
    }
    form.hidden = true;
    confirmation.hidden = false;
    modal.setAttribute("aria-labelledby", "confirmed-title");
    if (modal.open) confirmation.querySelector("button").focus();
  } catch {
    alertLine.textContent = "We couldn’t confirm your signup. Please try again.";
    alertLine.hidden = false;
  } finally {
    submit.textContent = "Join the waitlist";
    submit.disabled = false;
  }
});

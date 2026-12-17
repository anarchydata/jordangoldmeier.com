const modal = document.querySelector("#waitlist");
const form = modal.querySelector("form");
const submit = form.querySelector("button[type=submit]");
const confirmation = modal.querySelector('[role="status"]');
const alertLine = form.querySelector('[role="alert"]');
const instructions = form.querySelector("#signup-instructions");
const emailSignup = form.action.startsWith("mailto:");
const curriculum = document.querySelector("#curriculum");
const toggle = document.querySelector(".curriculum-toggle");

// A deployed Google Apps Script web app can be used directly as the form action.
// While using email, opening a draft isn't proof that the visitor sent it.
if (emailSignup) {
  instructions.textContent = "Send the prefilled email to jordan@anarchydata.com to join the waitlist.";
  submit.textContent = "Open email draft";
}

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
  const fields = new FormData(form);
  if (fields.get("website")) return;
  if (emailSignup) {
    const name = [fields.get("firstName"), fields.get("lastName")].map(s => s.trim()).join(" ");
    const body = [
      "Please add me to the AI in Excel workshop waitlist in Lisbon.",
      "",
      name,
      fields.get("email").trim()
    ].join("\r\n");
    const subject = encodeURIComponent("AI in Excel Lisbon workshop waitlist");
    window.location.href = form.action + "?subject=" + subject + "&body=" + encodeURIComponent(body);
    return;
  }
  submit.disabled = true;
  submit.textContent = "Saving…";
  alertLine.hidden = true;
  try {
    const response = await fetch(form.action, {
      method: "POST",
      credentials: "omit",
      body: new URLSearchParams(fields),
      signal: AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      alertLine.textContent = "Please check your details and try again, or email jordan@anarchydata.com.";
      alertLine.hidden = false;
      return;
    }
    form.hidden = true;
    confirmation.hidden = false;
    modal.setAttribute("aria-labelledby", "confirmed-title");
    if (modal.open) confirmation.querySelector("button").focus();
  } catch {
    alertLine.textContent = "We couldn’t confirm your signup. Please try again or email jordan@anarchydata.com.";
    alertLine.hidden = false;
  } finally {
    submit.textContent = "Join the waitlist";
    submit.disabled = false;
  }
});

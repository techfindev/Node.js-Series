document.querySelectorAll("[data-password-toggle]").forEach((checkbox) => {
  const passwordInput = document.getElementById(checkbox.dataset.passwordToggle);
  if (!passwordInput) {
    throw new Error(`Password input "${checkbox.dataset.passwordToggle}" was not found.`);
  }

  checkbox.addEventListener("change", () => {
    passwordInput.type = checkbox.checked ? "text" : "password";
  });
});

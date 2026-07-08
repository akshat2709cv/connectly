window.showToast = (message, type = 'success') => {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
};

document.querySelectorAll('[data-confirm-delete]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    if (!confirm('Delete this post permanently?')) event.preventDefault();
  });
});

document.querySelectorAll('[data-validate-post] textarea[name="content"]').forEach((textarea) => {
  const counter = textarea.closest('form')?.querySelector('[data-char-count]');
  const update = () => {
    if (counter) counter.textContent = `${textarea.value.length}/500`;
  };
  textarea.addEventListener('input', update);
  update();
});

document.querySelectorAll('[data-auth-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    const password = form.querySelector('input[name="password"]');
    const confirmPassword = form.querySelector('input[name="confirmPassword"]');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      event.preventDefault();
      showToast('Passwords do not match.', 'error');
    }
  });
});

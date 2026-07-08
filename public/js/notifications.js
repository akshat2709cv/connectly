document.addEventListener('click', async (event) => {
  const markButton = event.target.closest('.mark-read');
  if (markButton) {
    markButton.disabled = true;
    try {
      const response = await fetch(markButton.dataset.readUrl, { method: 'PATCH', headers: { 'Accept': 'application/json' } });
      const data = await response.json();
      if (!data.ok) throw new Error(data.message);
      markButton.closest('.notification')?.classList.remove('unread');
      markButton.remove();
    } catch (error) {
      showToast(error.message || 'Could not mark notification.', 'error');
    }
  }

  const allButton = event.target.closest('[data-mark-all-read]');
  if (allButton) {
    allButton.disabled = true;
    try {
      const response = await fetch('/api/notifications/read-all', { method: 'PATCH', headers: { 'Accept': 'application/json' } });
      const data = await response.json();
      if (!data.ok) throw new Error(data.message);
      document.querySelectorAll('.notification.unread').forEach((item) => item.classList.remove('unread'));
      document.querySelectorAll('.mark-read').forEach((item) => item.remove());
      showToast('Notifications marked as read.');
    } catch (error) {
      showToast(error.message || 'Could not update notifications.', 'error');
    } finally {
      allButton.disabled = false;
    }
  }
});

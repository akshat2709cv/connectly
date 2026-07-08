document.addEventListener('click', async (event) => {
  const button = event.target.closest('.follow-btn');
  if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(button.dataset.followUrl, { method: 'POST', headers: { 'Accept': 'application/json' } });
    const data = await response.json();
    if (!data.ok) throw new Error(data.message);
    button.classList.toggle('following', data.following);
    button.textContent = data.following ? 'Following' : 'Follow';
    document.querySelectorAll('[data-followers-count]').forEach((node) => (node.textContent = data.followersCount));
    showToast(data.following ? 'Now following.' : 'Unfollowed.');
  } catch (error) {
    showToast(error.message || 'Could not update follow.', 'error');
  } finally {
    button.disabled = false;
  }
});

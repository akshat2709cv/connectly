document.querySelectorAll('.comment-form').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = form.querySelector('input[name="content"]');
    const content = input.value.trim();
    if (!content) return showToast('Comment cannot be empty.', 'error');
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const response = await fetch(form.dataset.commentForm, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ content })
      });
      const data = await response.json();
      if (!data.ok) throw new Error(data.message);
      const list = form.parentElement.querySelector('.comment-list');
      const empty = list.querySelector('.empty-state');
      if (empty) empty.remove();
      const item = document.createElement('article');
      item.className = 'comment';
      item.dataset.commentId = data.comment._id;
      item.innerHTML = `
        <img class="avatar" src="${data.comment.author.profileImage}" alt="${data.comment.author.fullName} profile image">
        <div><p><strong>${data.comment.author.fullName}</strong> <span>@${data.comment.author.username} · ${data.comment.createdAt}</span></p><p>${data.comment.content}</p></div>
        <button class="icon-btn danger comment-delete" data-delete-url="/api/comments/${data.comment._id}" aria-label="Delete comment"><i class="fa-solid fa-trash"></i></button>`;
      list.prepend(item);
      document.querySelectorAll('[data-comment-count]').forEach((node) => (node.textContent = data.count));
      input.value = '';
      showToast('Comment added.');
    } catch (error) {
      showToast(error.message || 'Could not add comment.', 'error');
    } finally {
      button.disabled = false;
    }
  });
});

document.addEventListener('click', async (event) => {
  const button = event.target.closest('.comment-delete');
  if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(button.dataset.deleteUrl, { method: 'DELETE', headers: { 'Accept': 'application/json' } });
    const data = await response.json();
    if (!data.ok) throw new Error(data.message);
    button.closest('.comment')?.remove();
    document.querySelectorAll('[data-comment-count]').forEach((node) => (node.textContent = data.count));
    showToast('Comment deleted.');
  } catch (error) {
    button.disabled = false;
    showToast(error.message || 'Could not delete comment.', 'error');
  }
});

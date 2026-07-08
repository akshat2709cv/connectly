document.addEventListener('click', async (event) => {
  const button = event.target.closest('.like-btn');
  if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(button.dataset.likeUrl, { method: 'POST', headers: { 'Accept': 'application/json' } });
    const data = await response.json();
    if (!data.ok) throw new Error(data.message);
    button.classList.toggle('liked', data.liked);
    button.querySelector('i').className = `${data.liked ? 'fa-solid' : 'fa-regular'} fa-heart`;
    button.querySelector('[data-like-count]').textContent = data.likeCount;
  } catch (error) {
    showToast(error.message || 'Could not update like.', 'error');
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll('.load-more').forEach((button) => {
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'Loading...';
    try {
      const response = await fetch(`/api/feed?page=${button.dataset.nextPage}`);
      const data = await response.json();
      if (!data.ok) throw new Error(data.message);
      const currentUserId = document.body.dataset.currentUserId;
      const feed = document.getElementById('feed-list');
      const postHtml = (post) => {
        const liked = post.likes.some((id) => String(id) === String(currentUserId));
        const owned = String(post.author._id) === String(currentUserId);
        return `<article class="post-card card" data-post-id="${post._id}">
          <header class="post-head">
            <a href="/users/${post.author.username}"><img class="avatar" src="${post.author.profileImage}" alt="${post.author.fullName} profile image"></a>
            <div><a class="post-author" href="/users/${post.author.username}">${post.author.fullName}</a><p>@${post.author.username} · just now</p></div>
            ${owned ? `<div class="post-menu"><a class="icon-btn" href="/posts/${post._id}/edit" aria-label="Edit post"><i class="fa-solid fa-pen"></i></a><form action="/posts/${post._id}?_method=DELETE" method="POST" data-confirm-delete><button class="icon-btn danger" type="submit" aria-label="Delete post"><i class="fa-solid fa-trash"></i></button></form></div>` : ''}
          </header>
          <a class="post-body" href="/posts/${post._id}"><p>${post.content}</p></a>
          ${post.image ? `<a href="/posts/${post._id}"><img class="post-image" src="${post.image}" alt="Image attached to post"></a>` : ''}
          <footer class="post-actions">
            <button class="action like-btn ${liked ? 'liked' : ''}" data-like-url="/api/posts/${post._id}/like"><i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i><span data-like-count>${post.likes.length}</span></button>
            <a class="action" href="/posts/${post._id}"><i class="fa-regular fa-comment"></i><span data-comment-count>${post.commentCount || 0}</span></a>
          </footer>
        </article>`;
      };
      if (feed) feed.insertAdjacentHTML('beforeend', data.posts.map(postHtml).join(''));
      if (!data.hasMore) button.remove();
      else {
        button.dataset.nextPage = String(Number(button.dataset.nextPage) + 1);
        button.disabled = false;
        button.textContent = 'Load more';
      }
      showToast('More posts loaded.');
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Load more';
      showToast(error.message || 'Could not load posts.', 'error');
    }
  });
});

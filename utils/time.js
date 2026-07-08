const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const intervals = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60]
  ];
  for (const [label, value] of intervals) {
    const count = Math.floor(seconds / value);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

const joinedDate = (date) =>
  new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(date));

module.exports = { timeAgo, joinedDate };

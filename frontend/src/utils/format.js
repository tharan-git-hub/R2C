export const getAuthorLabel = (author) => {
  if (!author) return 'Anonymous';
  if (typeof author === 'string') return 'Developer';
  return author.profile?.name?.trim() || author.username || 'Anonymous';
};

export const formatShortDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getShareUrl = (snippetId) => {
  return `${window.location.origin}/snippets/${snippetId}`;
};

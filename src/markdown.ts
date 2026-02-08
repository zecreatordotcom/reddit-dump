import type { RedditResponse, RedditComment, RedditThing } from './types.js';

function formatDate(utc: number): string {
  const date = new Date(utc * 1000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes} UTC`;
}

function getBlockquotePrefix(depth: number): string {
  const cappedDepth = Math.min(depth, 5);
  return '> '.repeat(cappedDepth + 1);
}

function formatCommentBody(body: string, depth: number): string {
  const prefix = getBlockquotePrefix(depth);
  const lines = body.split('\n');
  return lines.map(line => `${prefix}${line}`).join('\n');
}

function formatComment(comment: RedditThing<RedditComment>, depth: number = 0): string {
  const c = comment.data;

  // Skip deleted comments with no body
  if (c.author === '[deleted]' && !c.body) {
    return '';
  }

  // Skip "more" entries
  if (comment.kind === 'more') {
    const moreCount = (comment.data as any).count;
    if (moreCount > 0) {
      const prefix = getBlockquotePrefix(depth);
      return `${prefix}*[${moreCount} more replies]*\n`;
    }
    return '';
  }

  const prefix = getBlockquotePrefix(depth);
  let output = '';

  // Comment header
  output += `${prefix}**u/${c.author}** (${c.score} pts) *${formatDate(c.created_utc)}*\n`;
  output += `${prefix}\n`;

  // Comment body
  output += formatCommentBody(c.body, depth) + '\n';

  // Process replies
  if (c.replies && typeof c.replies !== 'string') {
    output += '\n';
    for (const reply of c.replies.data.children) {
      const formattedReply = formatComment(reply, depth + 1);
      if (formattedReply) {
        output += formattedReply + '\n';
      }
    }
  }

  return output;
}

export function formatAsMarkdown(data: RedditResponse): string {
  const postThing = data[0];
  const commentsThing = data[1];

  const post = postThing.data.children[0].data;
  const comments = commentsThing.data.children;

  let output = '';

  // Post title
  output += `# ${post.title}\n\n`;

  // Metadata table
  output += `| Field | Value |\n`;
  output += `|-------|-------|\n`;
  output += `| Author | u/${post.author} |\n`;
  output += `| Subreddit | r/${post.subreddit} |\n`;
  output += `| Score | ${post.score} |\n`;
  output += `| Comments | ${post.num_comments} |\n`;
  output += `| Date | ${formatDate(post.created_utc)} |\n`;
  output += `| URL | https://reddit.com${post.permalink} |\n\n`;

  output += `---\n\n`;

  // Post body
  if (post.selftext) {
    output += `${post.selftext}\n\n`;
    output += `---\n\n`;
  }

  // Comments
  output += `## Comments\n\n`;

  for (const comment of comments) {
    const formattedComment = formatComment(comment);
    if (formattedComment) {
      output += formattedComment + '\n';
    }
  }

  return output;
}

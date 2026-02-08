#!/usr/bin/env node

import { writeFileSync } from 'fs';
import { fetchRedditPost } from './reddit.js';
import { formatAsMarkdown } from './markdown.js';

function sanitizeFilename(title: string, id: string): string {
  // Convert to lowercase and create slug
  let slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  // Limit to 80 characters
  if (slug.length > 80) {
    slug = slug.substring(0, 80).replace(/-+$/, '');
  }

  return `${slug}-${id}.md`;
}

function showUsage(): void {
  console.log(`
reddit-dump - Fetch Reddit posts and comments as markdown

Usage:
  reddit-dump <reddit-post-url>
  reddit-dump --help

Examples:
  reddit-dump https://reddit.com/r/programming/comments/abc123/
  pnpm dev https://reddit.com/r/programming/comments/abc123/
  `.trim());
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    showUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const url = args[0];

  try {
    console.log('Fetching Reddit post...');
    const data = await fetchRedditPost(url);

    console.log('Formatting as markdown...');
    const markdown = formatAsMarkdown(data);

    const post = data[0].data.children[0].data;
    const filename = sanitizeFilename(post.title, post.id);

    console.log(`Saving to ${filename}...`);
    writeFileSync(filename, markdown, 'utf-8');

    console.log(`✓ Done! Saved to ${filename}`);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();

import { exec } from 'child_process';
import { promisify } from 'util';
import type { RedditResponse } from './types.js';

const execAsync = promisify(exec);

export function normalizeRedditUrl(input: string): string {
  let url = input;

  // Validate URL matches Reddit post pattern
  const match = url.match(/\/r\/[^\/]+\/comments\/[a-z0-9]+/i);
  if (!match) {
    throw new Error('Invalid Reddit post URL. Expected format: https://reddit.com/r/<subreddit>/comments/<id>/');
  }

  // Normalize to www.reddit.com
  url = url.replace(/\/\/([a-z]+\.)?reddit\.com/, '//www.reddit.com');

  // Ensure trailing slash before .json
  if (!url.endsWith('/')) {
    url += '/';
  }

  // Append .json to the URL
  return `${url}.json`;
}

export async function fetchRedditPost(url: string): Promise<RedditResponse> {
  const jsonUrl = normalizeRedditUrl(url);

  // Reddit blocks Node.js fetch, so we use curl as a workaround
  try {
    const { stdout, stderr } = await execAsync(
      `curl -s -H "User-Agent: reddit-dump-cli/1.0.0" "${jsonUrl}"`
    );

    if (stderr) {
      throw new Error(`curl error: ${stderr}`);
    }

    const data = JSON.parse(stdout);

    // Check for Reddit API error responses
    if (data.error === 404) {
      throw new Error('Post not found (404)');
    }
    if (data.error === 429) {
      throw new Error('Rate limited by Reddit (429). Try again later.');
    }
    if (data.message && data.error) {
      throw new Error(`Reddit API error ${data.error}: ${data.message}`);
    }

    // Validate response structure
    if (!Array.isArray(data) || data.length < 2) {
      throw new Error('Unexpected response format from Reddit API');
    }

    return data as RedditResponse;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse Reddit response as JSON');
    }
    throw error;
  }
}

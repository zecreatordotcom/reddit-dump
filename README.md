# reddit-dump

A CLI tool to fetch Reddit posts and their comments via the JSON API and save them as well-formatted markdown files. Useful for archiving and analyzing Reddit discussions offline.

## Features

- Fetches Reddit posts with all comments
- Preserves comment threading with nested blockquotes
- No authentication required
- Zero runtime dependencies
- Outputs clean, readable markdown

## Installation

```bash
pnpm install
pnpm build
```

## Usage

### Development

```bash
pnpm dev <reddit-post-url>
```

### Production

```bash
# After building
node dist/cli.js <reddit-post-url>

# Or run directly if made executable
./dist/cli.js <reddit-post-url>
```

### Examples

```bash
pnpm dev https://reddit.com/r/programming/comments/abc123/
node dist/cli.js https://reddit.com/r/AskReddit/comments/xyz789/
```

## Output Format

The tool generates a markdown file named `<post-slug>-<id>.md` with:

- Post title as H1
- Metadata table (author, subreddit, score, comments, date, URL)
- Post body (if present)
- Nested comments with blockquote indentation

### Example Output

```markdown
# Post Title

| Field | Value |
|-------|-------|
| Author | u/username |
| Subreddit | r/subreddit |
| Score | 1234 |
| Comments | 567 |
| Date | 2024-01-15 14:30 UTC |
| URL | https://reddit.com/r/... |

---

Post body here...

---

## Comments

> **u/commenter** (42 pts) *2024-01-15 15:00 UTC*
>
> Top-level comment text.

>> **u/replier** (10 pts) *2024-01-15 15:30 UTC*
>>
>> Nested reply text.
```

## Technical Details

- **Language**: TypeScript (ESM)
- **Runtime**: Node.js v18+
- **API**: Reddit JSON API (no auth required)
- **Dependencies**: Development only (typescript, tsx, @types/node)

### Why curl?

Reddit blocks Node.js native fetch requests but allows curl. The tool uses curl as a workaround to fetch data from Reddit's JSON API.

## Project Structure

```
src/
  cli.ts       - Entry point and file handling
  reddit.ts    - URL normalization and fetching
  markdown.ts  - Markdown formatting logic
  types.ts     - Reddit API type definitions
```

## License

ISC

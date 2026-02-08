// Reddit API response types

export interface RedditThing<T> {
  kind: string;
  data: T;
}

export interface RedditListing<T> {
  kind: 'Listing';
  data: {
    children: RedditThing<T>[];
    after: string | null;
    before: string | null;
  };
}

export interface RedditPost {
  id: string;
  title: string;
  author: string;
  subreddit: string;
  selftext: string;
  score: number;
  num_comments: number;
  created_utc: number;
  permalink: string;
  url: string;
}

export interface RedditComment {
  id: string;
  author: string;
  body: string;
  score: number;
  created_utc: number;
  depth: number;
  replies: RedditListing<RedditComment> | '';
}

export type RedditResponse = [
  RedditListing<RedditPost>,
  RedditListing<RedditComment>
];

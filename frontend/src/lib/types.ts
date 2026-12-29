import type { Finding } from "@/lib/mock";

export type { Finding };

export type Repo = {
  id: number;
  url: string;
  owner: string;
  name: string;
  share_token: string | null;
  created_at: string;
};

export type Report = {
  analyzed_at: string;
  file_count: number;
  route_count: number;
  scores: { name: string; score: number }[];
  findings: Finding[];
};

export type PullRequestItem = {
  number: number;
  title: string;
  author: string;
};

export type PullRequestReview = {
  number: number;
  title: string;
  findings: Finding[];
  note?: string;
};

export type HistoryPoint = {
  analyzed_at: string;
  scores: { name: string; score: number }[];
};

export type Source = { path: string; start_line: number; end_line: number };

export type Answer = { answer: string; sources: Source[] };

export type Me = {
  id: number;
  name: string;
  email: string;
  is_email_verified: boolean;
  has_password: boolean;
};

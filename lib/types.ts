export type SoftwareStatus = "draft" | "published";
export type SubmissionStatus = "pending" | "approved" | "rejected";

export type Software = {
  id: string;
  name: string;
  description: string;
  author: string | null;
  download_url: string;
  icon_url: string | null;
  os_tags: string[];
  category_tags: string[];
  status: SoftwareStatus;
  source_note: string | null;
  created_at: string;
  updated_at: string;
};

export type Submission = {
  id: string;
  app_name: string;
  url: string | null;
  description: string;
  status: SubmissionStatus;
  created_at: string;
  user_id: string | null;
  profiles?: Pick<Profile, "display_name" | "approved_submission_count"> | null;
};

export type Profile = {
  id: string;
  display_name: string | null;
  approved_submission_count: number;
  created_at: string;
};

export type Rating = {
  id: string;
  software_id: string;
  user_id: string;
  rating: number;
  created_at: string;
  updated_at: string;
};

export type RatingSummary = {
  software_id: string;
  avg_rating: number;
  rating_count: number;
};

export type Bookmark = {
  id: string;
  software_id: string;
  user_id: string;
  created_at: string;
};

export type Comment = {
  id: string;
  software_id: string;
  user_id: string;
  body: string;
  created_at: string;
  updated_at: string;
  profiles: Pick<Profile, "display_name" | "approved_submission_count"> | null;
};

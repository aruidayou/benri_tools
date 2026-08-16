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
  user_id: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  approved_submission_count: number;
  created_at: string;
};

export type Rating = {
  id: string;
  software_id: string;
  user_id: string;
  stars: number;
  created_at: string;
  updated_at: string;
};

export type Bookmark = {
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
  profile: Pick<Profile, "display_name" | "avatar_url" | "approved_submission_count"> | null;
};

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
};

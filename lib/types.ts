import type { BlogCategoryId } from "@/lib/blog-taxonomy";
import type { CategoryId, DisabilityId, RegionId, RoleId } from "@/lib/taxonomy";

export type Post = {
  id: string;
  category: CategoryId;
  title: string;
  company: string;
  location: string;
  regions: RegionId[];
  disabilities: DisabilityId[];
  role: RoleId;
  salary: string;
  deadline: string;
  closed: boolean;
  phone: string;
  email: string;
  url: string;
  author: string;
  postedAt: string;
  imported: boolean;
  body: string;
};

export type BlogPost = {
  id: string;
  category: BlogCategoryId;
  title: string;
  summary: string;
  body: string;
  author: string;
  publishedAt: string;
  sourceUrl: string;
  blogCategory: string;
  imported: boolean;
};

export type FormState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

export const emptyFormState: FormState = { ok: false, message: "" };

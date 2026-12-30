import { z } from "zod";
export const labels = {
  name: "Full name",
  preferred: "Preferred name",
  city: "Current city",
  nationality: "Nationality",
  languages: "Languages known",
  birth: "Date of birth",
  place: "Birthplace",
  intro: "Introduction",
  tagline: "Tagline",
  career: "Professional fields",
  titles: "Professional titles",
  interests: "Interests",
  background: "Personal background",
  childhood: "Childhood story",
  personality: "Personality",
  strengths: "Strengths",
  values: "Values",
  philosophy: "Life philosophy",
  inspirations: "Inspirations",
  hobbies: "Hobbies",
  mission: "Personal mission",
  vision: "Long-term vision",
  email: "Public email",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  github: "GitHub",
  facebook: "Facebook",
};
export const categories = [
  "Career",
  "Education",
  "Achievement",
  "Family memory",
  "Ambition",
  "Update",
] as const;
const asset = z
  .string()
  .refine(
    (s) =>
      !s ||
      /^https:\/\//.test(s) ||
      /^data:(image\/(png|jpeg|webp)|application\/pdf);base64,/.test(s),
  );
export const entry = z.object({
  category: z.enum(categories),
  date: z.string(),
  title: z.string().trim().min(1),
  body: z.string(),
  photo: asset,
});
export const schema = z.object({
  ...(Object.fromEntries(
    Object.keys(labels).map((k) => [k, z.string()]),
  ) as Record<keyof typeof labels, z.ZodString>),
  name: z.string().trim().min(1),
  photo: asset,
  resume: asset,
  entries: z.array(entry),
});
export type Profile = z.infer<typeof schema>;
export const initial: Profile = schema.parse({
  ...Object.fromEntries(Object.keys(labels).map((k) => [k, ""])),
  name: "Pulijala Prashanth Goud",
  preferred: "Prashanth",
  city: "Hyderabad, Telangana, India",
  nationality: "Indian",
  languages: "Telugu, English",
  intro:
    "My work spans mathematics teaching, physical education, system administration and real estate.",
  tagline: "At the intersection of education, technology and real estate.",
  career:
    "Mathematics Teaching, Physical Education, System Administration, Real Estate",
  titles:
    "Mathematics Teacher, Physical Educator, System Administrator, Real Estate Professional",
  interests:
    "Technology, Stock Market, Programming, Education, Personal Development, Finance",
  photo: "",
  resume: "",
  entries: [],
});
export const split = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const connected = !!(url && key);

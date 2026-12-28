import { Github, Linkedin, Mail, Instagram } from "lucide-react";
import SITE from "../../content/site.json";

/** The name at the end of a profile address. */
const handle = (url: string) => `@${url.replace(/\/+$/, "").split("/").at(-1)}`;

export const socialLinks = [
  {
    name: "GitHub",
    url: SITE.links.github,
    icon: Github,
    handle: handle(SITE.links.github),
  },
  {
    name: "LinkedIn",
    url: SITE.links.linkedin,
    icon: Linkedin,
    handle: "Param Patel",
  },
  {
    name: "Instagram",
    url: SITE.links.instagram,
    icon: Instagram,
    handle: handle(SITE.links.instagram),
  },
  {
    name: "Email",
    url: `mailto:${SITE.links.email}`,
    icon: Mail,
    handle: SITE.links.email,
  },
] as const;

import { projects } from '../src/content/projects';

/** The Studio's status field only accepts these values. */
const CMS_STATUS: Record<string, string> = {
  'Team project': 'Experimental',
  'Prototype in development': 'In Development',
  Experimental: 'Experimental',
  Live: 'Active',
};

/** Project entries for Sanity, written from the same facts as the site. */
export const cmsProjects = projects.map((project) => ({
  _type: 'project',
  title: project.title,
  slug: { _type: 'slug', current: project.slug },
  category: project.category,
  status: CMS_STATUS[project.status],
  description: [project.summary, ...project.details.map((detail) => `${detail.label}: ${detail.text}`)].join(' '),
  featured: project.featured,
  techStack: project.techStack,
  ...(project.githubUrl && { githubUrl: project.githubUrl }),
  ...(project.liveUrl && { liveUrl: project.liveUrl }),
}));

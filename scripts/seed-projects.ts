import { createClient } from 'next-sanity';
import { loadEnvConfig } from '@next/env';
import { cmsProjects } from './cms-projects';

// Load env vars using Next.js built-in loader
loadEnvConfig(process.cwd());

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

const defaultProjects = cmsProjects;

async function seed() {
  console.log("Checking for existing projects...");
  const existing = await client.fetch(`count(*[_type == "project"])`);
  
  if (existing > 0) {
    console.log(`Found ${existing} projects in the database. Deleting them to replace with the new narrative...`);
    const allProjects = await client.fetch(`*[_type == "project"]._id`);
    for (const id of allProjects) {
      await client.delete(id);
    }
  }

  console.log("Seeding projects with new text from src/content...");
  
  for (const project of defaultProjects) {
    console.log(`Creating: ${project.title}`);
    try {
      await client.create(project);
      console.log(`   Success!`);
    } catch (err) {
      console.error(`   Failed to create ${project.title}:`, err);
    }
  }

  console.log("Seeding complete! You can now view them on the site and in your CMS at /admin/studio.");
}

seed();

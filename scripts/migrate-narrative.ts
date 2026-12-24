import { createClient } from 'next-sanity';
import { loadEnvConfig } from '@next/env';
import { cmsProjects } from './cms-projects';
import path from 'path';

// Load env vars using Next.js built-in loader
loadEnvConfig(process.cwd());

if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.SANITY_API_TOKEN) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN in .env.local");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

const updates = cmsProjects.map((project) => ({
  matchTitle: project.title,
  newTitle: project.title,
  newStatus: project.status,
  newDescription: project.description,
}));

async function migrate() {
  console.log("Fetching projects...");
  const query = `*[_type == "project"]`;
  const projects = await client.fetch(query);

  console.log(`Found ${projects.length} projects. Checking for updates...`);

  for (const project of projects) {
    // Find matching update rule
    const rule = updates.find(u => project.title.toLowerCase().includes(u.matchTitle.toLowerCase()));
    
    if (rule) {
      console.log(`Updating: ${project.title} -> ${rule.newTitle}`);
      
      try {
        await client
          .patch(project._id)
          .set({
            title: rule.newTitle,
            description: rule.newDescription,
            status: rule.newStatus
          })
          .commit();
        console.log(`   Success!`);
      } catch (err) {
        console.error(`   Failed to update ${project._id}:`, err);
      }
    } else {
      console.log(`No matching rule for: ${project.title}`);
    }
  }

  console.log("Migration complete!");
}

migrate();

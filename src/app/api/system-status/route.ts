import { NextResponse } from 'next/server';
import { projects } from '@/content/projects';

export async function GET() {
  try {
    // 1. The projects on the site, by how far along they are. Every status counts as one of the three.
    const archivedCount = projects.filter(({ status }) => /archived/i.test(status)).length;
    const trainingCount = projects.filter(({ status }) => /experiment|develop|prototype/i.test(status)).length;
    const activeCount = projects.length - archivedCount - trainingCount;

    // 2. Fetch Vercel Deployment Status
    // Null means not known. Nothing here is ever made up.
    let deploymentStatus: string | null = null;
    let lastDeployment: string | null = null;
    
    if (process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID) {
      try {
        const vercelRes = await fetch(`https://api.vercel.com/v6/deployments?projectId=${process.env.VERCEL_PROJECT_ID}&limit=1`, {
          headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}` }
        });
        const vercelData = await vercelRes.json();
        if (vercelData.deployments && vercelData.deployments.length > 0) {
          deploymentStatus = vercelData.deployments[0].state === 'READY' ? 'Operational' : 'Building';
          lastDeployment = new Date(vercelData.deployments[0].created).toISOString();
        }
      } catch (e) {
        console.warn("Vercel API fetch failed", e);
      }
    }

    // 3. Fetch GitHub Activity for Param96
    let recentCommits: number | null = null;
    
    try {
      // Fetch public events for the user without requiring a token
      const ghRes = await fetch(`https://api.github.com/users/Param96/events/public`, {
        next: { revalidate: 3600 } // Cache for 1 hour to prevent rate limits
      });
      
      if (ghRes.ok) {
        const ghData = await ghRes.json();
        if (Array.isArray(ghData)) {
          const pushEvents = ghData.filter(event => event.type === 'PushEvent');
          // GitHub may leave the commits out of an event. A partial count would be a wrong one.
          if (pushEvents.every(event => Array.isArray(event.payload.commits))) recentCommits = pushEvents.reduce((acc, event) => acc + event.payload.commits.length, 0);
        }
      } else {
        console.warn("GitHub API fetch returned non-200 status", ghRes.status);
      }
    } catch (e) {
      console.warn("GitHub API fetch failed", e);
    }

    return NextResponse.json({
      system: {
        status: deploymentStatus,
        lastSync: lastDeployment,
      },
      intelligence: {
        activeNodes: activeCount,
        trainingNodes: trainingCount,
        archivedNodes: archivedCount,
        recentCommits
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("System Status API Error:", error);
    return NextResponse.json({ error: 'Failed to fetch system status' }, { status: 500 });
  }
}

import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'researchPage',
  title: 'Research Page Config',
  type: 'document',
  fields: [
    defineField({
      name: 'roleTitle',
      title: 'Operational Role Title',
      type: 'string',
      description: 'e.g. Data Verification Team Lead',
      initialValue: 'Data Verification Team Lead'
    }),
    defineField({
      name: 'roleDescription',
      title: 'Role Description',
      type: 'text',
      description: 'The main paragraph explaining your role.',
      initialValue: 'I served as Data Verification Team Lead in a cybersecurity course research initiative backed by CERT-In, the Indian Computer Emergency Response Team. The initiative researches, evaluates and verifies free and paid courses from different platforms and providers, across cybersecurity domains and from beginner to advanced level. The aim is more reliable course information for learners.'
    }),
    defineField({
      name: 'node1',
      title: 'Node 1: Intelligence Systems',
      type: 'object',
      fields: [
        { name: 'title', type: 'string', title: 'Title', initialValue: 'Structured Intelligence Systems' },
        { name: 'subtitle', type: 'string', title: 'Subtitle', initialValue: 'Reading course records from PDFs, spreadsheets and web pages into one consistent format.' },
        { name: 'content', type: 'text', title: 'Expanded Content', initialValue: 'The initiative covers free and paid courses from many providers, across different cybersecurity domains and from beginner to advanced level. Course details change often, and checking every record by hand is slow.\n\nAI Verify Agent, developed by the team as part of the initiative, reads course lists from PDFs and spreadsheets, opens each linked page, and extracts details such as fees, duration and institute so they can be compared field by field.' },
        { name: 'stat1Value', type: 'string', title: 'Stat 1 Value' },
        { name: 'stat1Label', type: 'string', title: 'Stat 1 Label' },
        { name: 'stat2Value', type: 'string', title: 'Stat 2 Value' },
        { name: 'stat2Label', type: 'string', title: 'Stat 2 Label' },
      ]
    }),
    defineField({
      name: 'node2',
      title: 'Node 2: ML Validation',
      type: 'object',
      fields: [
        { name: 'title', type: 'string', title: 'Title', initialValue: 'AI-Assisted Validation' },
        { name: 'subtitle', type: 'string', title: 'Subtitle', initialValue: 'A prototype that flags course information that may be inaccurate, inconsistent or misleading.' },
        { name: 'content', type: 'text', title: 'Expanded Content', initialValue: 'AI Verify Agent supports the team\'s verification work. The prototype measures how closely each record matches its web page, using text similarity and differences in fees and duration. An XGBoost classifier then suggests a status, such as valid, outdated or broken link.\n\nIt is still in development, and I have not published accuracy figures for it.' },
        { name: 'confidenceScore', type: 'string', title: 'Confidence Score Display' },
        { name: 'feature1Label', type: 'string', title: 'Feature 1 Label', initialValue: 'XGBoost Classifier' },
        { name: 'feature2Label', type: 'string', title: 'Feature 2 Label', initialValue: 'Text Similarity' },
      ]
    })
  ]
});

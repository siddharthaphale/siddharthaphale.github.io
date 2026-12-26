import { scgrtBlogUrl, scgrtPaper, scgrtProjectLinks } from './papers.js'

// The course write-up has its own title and URL, separate from the manuscript.
export const projects = [
  {
    id: scgrtPaper.id,
    thumb: '/projects/scgrt/knockdown-overview-thumb.webp',
    fullFigure: '/projects/scgrt/knockdown-overview.png',
    alt: 'scGRT overview showing gene expression changes in two cell lines and a graph-guided correction.',
    enlargeThumb: true,
    title: 'scGRT — Single-cell graph residual transfer',
    venue: 'CS224W course project',
    authors: scgrtPaper.authors,
    takeaway: 'scGRT combines a gene graph with a few measured responses to predict how genetic perturbations affect a new cell type.',
    blurb: 'In single-cell perturbation prediction, models often make similar errors for related genes. scGRT exploits this structure to improve predictions across cell types with limited experimental data.',
    articleTitle: 'Predicting Single-Cell Perturbation Responses Across Contexts with Graph Residual Transfer',
    articleExcerpt: 'Cell-specific responses to genetic perturbations complicate transfer across cellular contexts, particularly when paired experimental measurements are scarce.',
    articleDate: '2026-12-21',
    paperUrl: scgrtBlogUrl,
    source: 'Medium',
    links: scgrtProjectLinks,
  },
]

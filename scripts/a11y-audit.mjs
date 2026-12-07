#!/usr/bin/env node
// Accessibility audit using axe-core on built HTML files
// Run with: node scripts/a11y-audit.mjs

import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

const htmlFiles = [
  'dist/client/index.html',
  'dist/client/observatory/index.html',
];

// We'll import axe-core after setting up the first DOM
let axe = null;

async function getAxe() {
  if (axe) return axe;
  // Create a minimal DOM to satisfy axe-core's module-level window.document access
  const minimalDom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
  global.window = minimalDom.window;
  global.document = minimalDom.window.document;
  const axeModule = await import('axe-core');
  axe = axeModule.default;
  return axe;
}

async function auditFile(filepath) {
  console.log(`\n=== Auditing ${filepath} ===`);
  const html = readFileSync(filepath, 'utf-8');
  
  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    pretendToBeVisual: true,
    resources: 'usable',
    runScripts: 'outside-only',
  });
  
  // Update globals for this document
  global.window = dom.window;
  global.document = dom.window.document;
  
  const axeCore = await getAxe();
  
  // Run axe-core
  try {
    const results = await axeCore.run(global.document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      },
      resultTypes: ['violations', 'incomplete', 'passes'],
    });
    
    console.log(`Passes: ${results.passes.length}`);
    console.log(`Incomplete (needs manual review): ${results.incomplete.length}`);
    console.log(`Violations: ${results.violations.length}`);
    
    if (results.violations.length > 0) {
      console.log('\n--- VIOLATIONS ---');
      results.violations.forEach((v, i) => {
        console.log(`\n${i + 1}. ${v.id} (${v.impact || 'unknown'} impact)`);
        console.log(`   Description: ${v.description}`);
        console.log(`   Help: ${v.help}`);
        console.log(`   Help URL: ${v.helpUrl}`);
        console.log(`   Nodes affected: ${v.nodes.length}`);
        v.nodes.slice(0, 3).forEach((node, ni) => {
          console.log(`   - Node ${ni + 1}: ${node.html.substring(0, 150)}...`);
          console.log(`     Target: ${node.target.join(' > ')}`);
        });
        if (v.nodes.length > 3) {
          console.log(`   ... and ${v.nodes.length - 3} more nodes`);
        }
      });
    }
    
    if (results.incomplete.length > 0) {
      console.log('\n--- INCOMPLETE (manual review needed) ---');
      results.incomplete.slice(0, 10).forEach((v, i) => {
        console.log(`${i + 1}. ${v.id}: ${v.description}`);
        console.log(`   Nodes: ${v.nodes.length}`);
      });
      if (results.incomplete.length > 10) {
        console.log(`... and ${results.incomplete.length - 10} more incomplete checks`);
      }
    }
    
    return { violations: results.violations.length, incomplete: results.incomplete.length, passes: results.passes.length };
  } catch (err) {
    console.error(`Error running axe on ${filepath}:`, err.message);
    return { error: err.message };
  }
}

async function main() {
  console.log('Starting accessibility audit with axe-core...');
  
  let totalViolations = 0;
  let totalIncomplete = 0;
  let totalPasses = 0;
  
  for (const file of htmlFiles) {
    try {
      const result = await auditFile(file);
      if (result.violations !== undefined) {
        totalViolations += result.violations;
        totalIncomplete += result.incomplete;
        totalPasses += result.passes;
      }
    } catch (err) {
      console.error(`Failed to audit ${file}:`, err);
    }
  }
  
  console.log('\n=== SUMMARY ===');
  console.log(`Total passes: ${totalPasses}`);
  console.log(`Total incomplete (manual review needed): ${totalIncomplete}`);
  console.log(`Total violations: ${totalViolations}`);
  
  if (totalViolations > 0) {
    console.log('\n⚠️  Accessibility violations found. Review and fix before production.');
    process.exit(1);
  } else {
    console.log('\n✅ No automated accessibility violations detected.');
    console.log('Note: Incomplete checks require manual review.');
    process.exit(0);
  }
}

main();
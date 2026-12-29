import fs from 'node:fs';

const content = JSON.parse(fs.readFileSync('/workspace/speaking-site/content.json', 'utf8'));

// For the File (kit) app: a TS module.
fs.mkdirSync('/downloads/speaking/src', { recursive: true });
fs.writeFileSync(
  '/downloads/speaking/src/content.ts',
  `// Generated from content.json\nexport const content = ${JSON.stringify(content, null, 4)} as const;\n`
);

// For the static site: a plain JS global so it also works from file://
fs.writeFileSync(
  '/workspace/speaking-site/data.js',
  `window.CONTENT = ${JSON.stringify(content, null, 2)};\n`
);
console.log('sessions', content.sessions.length, 'outcomes', content.outcomes.length);

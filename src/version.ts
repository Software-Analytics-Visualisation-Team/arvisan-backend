import * as fs from 'fs';
import { execSync } from 'node:child_process';

export interface GitCommitInfo {
  hash: string;
  shortHash: string;
  date: Date;
  tags: string[];
}

function readCommandOutput(command: string): string | undefined {
  try {
    return execSync(command, {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim();
  } catch {
    return undefined;
  }
}

function getVersionFromGit(): GitCommitInfo {
  const shortHash = readCommandOutput('git rev-parse --short HEAD');
  const lastCommit = readCommandOutput('git log -1');
  const tags = readCommandOutput('git tag --contains HEAD');

  if (!shortHash || !lastCommit) {
    return {
      hash: 'unknown',
      shortHash: 'unknown',
      date: new Date(0),
      tags: [],
    };
  }

  const lastCommitLines = lastCommit.split('\n').map((l) => l.trim());

  const hash = lastCommitLines[0].split(' ')[1].trim();
  const dateLine = lastCommitLines.find((l) => l.includes('Date:')) || '';
  const date = new Date(dateLine.substring(dateLine.indexOf('Date:') + 1).trim());

  return {
    hash,
    shortHash,
    date,
    tags: tags ? tags.split(/\s+/).filter((t) => t.length > 0) : [],
  };
}

export function getVersion(): GitCommitInfo {
  if (fs.existsSync('./version.json')) {
    return JSON.parse(fs.readFileSync('./version.json', 'utf-8'));
  }
  return getVersionFromGit();
}

export function cacheVersion(): void {
  const version = JSON.stringify(getVersionFromGit());
  fs.writeFileSync('./version.json', version, 'utf-8');
}

if (['-s', '--save'].includes(process.argv[2])) {
  cacheVersion();
}

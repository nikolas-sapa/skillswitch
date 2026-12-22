// src/adapters/rovo.ts — standalone Rovo CLI personal skills
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { CliAdapter, AdapterSkill } from './types.js';
import { scanDirSkills, disableDirSkill, enableDirSkill, findSkillDir } from './helpers.js';

const ROVO_DIR = path.join(os.homedir(), '.rovo');

export class RovoAdapter implements CliAdapter {
  readonly cliName = 'rovo';
  readonly displayName = 'Rovo CLI';
  readonly skillsDirs = [path.join(ROVO_DIR, 'skills')];

  isInstalled(): boolean {
    return fs.existsSync(ROVO_DIR);
  }

  scanSkills(): AdapterSkill[] {
    return scanDirSkills(this.skillsDirs[0]);
  }

  private skillDir(name: string): string {
    const dir = findSkillDir(name, this.skillsDirs, true);
    if (!dir) throw new Error(`Skill "${name}" not found in Rovo CLI skills directory`);
    return dir;
  }

  disableSkill(name: string): void {
    disableDirSkill(name, this.skillDir(name));
  }

  enableSkill(name: string): void {
    enableDirSkill(name, this.skillDir(name));
  }
}

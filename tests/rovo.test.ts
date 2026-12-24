import { expect, it, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

it('manages only personal Rovo CLI skills, leaving Rovo Dev and shared skills untouched', async () => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skillswitch-rovo-')));
  const skill = (dir: string) => path.join(home, dir, 'skills', 'review', 'SKILL.md');
  function seed(dir: string) {
    fs.mkdirSync(path.dirname(skill(dir)), { recursive: true });
    fs.writeFileSync(skill(dir), `---\ndescription: ${dir}\n---\n`);
  }

  try {
    vi.stubEnv('HOME', home);
    vi.stubEnv('USERPROFILE', home);
    expect(os.homedir()).toBe(home);
    vi.resetModules();
    const { getAdapter } = await import('../src/adapters/index.js');
    const adapter = getAdapter('rovo');
    seed('.rovodev');
    seed('.agents');
    expect(adapter.isInstalled()).toBe(false);
    expect(adapter.scanSkills()).toEqual([]);

    seed('.rovo');
    expect(adapter.isInstalled()).toBe(true);
    expect(adapter.scanSkills()).toEqual([{ name: 'review', status: 'active', description: '.rovo' }]);
    adapter.disableSkill('review');
    expect(fs.existsSync(skill('.rovo'))).toBe(false);
    expect(fs.existsSync(skill('.rovodev'))).toBe(true);
    expect(fs.existsSync(skill('.agents'))).toBe(true);
    adapter.enableSkill('review');
    expect(fs.existsSync(skill('.rovo'))).toBe(true);
  } finally {
    vi.unstubAllEnvs();
    fs.rmSync(home, { recursive: true, force: true });
  }
});

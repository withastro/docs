import { createLunaria } from '@lunariajs/core';
import { buildDashboard } from '@lunariajs/core/dashboard';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SvgSummary } from './lunaria/summary.ts';

const lunaria = await createLunaria();
const status = await lunaria.getFullStatus();

const outDir = lunaria.config.outDir;
await buildDashboard({ lunaria, status, outDir });
writeFileSync(join(outDir, 'summary.svg'), SvgSummary(lunaria.config, status));

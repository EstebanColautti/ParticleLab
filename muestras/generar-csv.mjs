import { writeFileSync } from 'node:fs';
import { csv, experiments } from '../dist/model.js';
import { beginExperiment, freshSession, recordMeasurement } from '../dist/session.js';

const session = freshSession();
for (const id of ['boyle', 'temperature', 'amount']) {
  beginExperiment(session, id);
  const { axis, values } = experiments[id];
  for (const value of values) {
    session.state[axis] = value;
    recordMeasurement(session);
  }
}
writeFileSync(new URL('./practicas-ejemplo.csv', import.meta.url), csv(session.records), 'utf8');

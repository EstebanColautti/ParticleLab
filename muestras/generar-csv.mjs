import { writeFileSync } from "node:fs";
import { csv, experiments, experimentState } from "../dist/model.js";
import { beginExperiment, freshSession, recordMeasurement } from "../dist/session.js";

const session = freshSession();
for (const id of ["boyle", "temperature", "amount", "charles"]) {
  beginExperiment(session, id);
  for (const value of experiments[id].values) {
    session.state = experimentState(id, value);
    recordMeasurement(session);
  }
}
writeFileSync(new URL("./practicas-ejemplo.csv", import.meta.url), csv(session.records), "utf8");

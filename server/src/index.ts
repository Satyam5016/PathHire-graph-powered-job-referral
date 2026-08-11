import { createApp } from "./app.js";
import { config } from "./config.js";
import { registerDatabaseShutdownHandlers } from "./database.js";

const app = createApp();

registerDatabaseShutdownHandlers();

app.listen(config.PORT, () => {
  console.log(`PathHire API listening on port ${config.PORT}`);
});

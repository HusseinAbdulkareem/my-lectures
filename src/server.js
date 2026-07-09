require("./config/env");

const app = require("./app");
const connectDB = require("./config/database");

connectDB();

app.listen(process.env.PORT || 5050, () => {
  console.log("Backend server is running");
});

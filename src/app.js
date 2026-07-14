const path = require("path");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./config/swagger");

const authRoute = require("./modules/auth/auth.routes");
const roleRoute = require("./modules/auth/role.routes");
const userRoute = require("./modules/users/user.routes");
const settingRoute = require("./modules/settings/setting.routes");
const stageRoute = require("./modules/stages/stage.routes");
const subjectRoute = require("./modules/subjects/subject.routes");
const doctorRoute = require("./modules/doctors/doctor.routes");
const administrativeAccountRoute = require("./modules/administrativeAccounts/administrativeAccount.routes");
const studentRoute = require("./modules/students/student.routes");
const lectureRoute = require("./modules/lectures/lecture.routes");
const uploadRoute = require("./modules/uploads/upload.routes");
const quizRoute = require("./modules/quizzes/quiz.routes");
const questionRoute = require("./modules/questions/question.routes");
const attemptRoute = require("./modules/attempts/attempt.routes");
const notificationRoute = require("./modules/notifications/notification.routes");
const subscriptionRoute = require("./modules/subscriptions/subscription.routes");
const mobileRoute = require("./modules/mobile/mobile.routes");
const dashboardRoute = require("./modules/dashboard/dashboard.routes");
const postRoute = require("./modules/posts/post.routes");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

const configuredOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin || configuredOrigins.includes(origin)) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const url = new URL(origin);
      return url.protocol === "http:" && url.hostname === "localhost" && Boolean(url.port);
    } catch {
      return false;
    }
  }

  return false;
};

const corsOptions = {
  origin(origin, callback) {
    callback(null, isAllowedOrigin(origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(helmet());
app.use(morgan("common"));

app.get("/", (req, res) => {
  res.send("Hello, World");
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/auth", authRoute);
app.use("/api/roles", roleRoute);
app.use("/api/users", userRoute);
app.use("/api/settings", settingRoute);
app.use("/api/stages", stageRoute);
app.use("/api/subjects", subjectRoute);
app.use("/api/doctors", doctorRoute);
app.use("/api/administrative-accounts", administrativeAccountRoute);
app.use("/api/students", studentRoute);
app.use("/api/lectures", lectureRoute);
app.use("/api/uploads", uploadRoute);
app.use("/api/quizzes", quizRoute);
app.use("/api/questions", questionRoute);
app.use("/api/attempts", attemptRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/subscriptions", subscriptionRoute);
app.use("/api/mobile", mobileRoute);
app.use("/api/dashboard", dashboardRoute);
app.use("/api/posts", postRoute);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

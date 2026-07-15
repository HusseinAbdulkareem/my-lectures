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

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Express's "trust proxy" setting controls how many hops of
// X-Forwarded-For it trusts to determine the real client IP — this is what
// express-rate-limit (login/register/refresh/logout) keys its buckets on.
// Get it wrong and rate limiting either collapses onto the proxy's single
// IP (one bad actor locks out everyone behind the same proxy) or becomes
// spoofable by a client setting its own X-Forwarded-For header.
//
// TRUST_PROXY lets ops match their actual topology exactly:
//   - a number ("1", "2", ...): trust exactly that many hops (Nginx or a
//     single load balancer directly in front = 1; Cloudflare -> ALB -> Nginx
//     = 2 or 3, etc. — see whichever proxies sit in front of this app)
//   - "true"/"false": trust every hop / none
//   - anything else (e.g. a preset like "loopback", or a comma-separated
//     IP/CIDR list): passed straight through to Express as-is
// With no override, production defaults to 1 (the common single
// reverse-proxy/load-balancer case: Nginx, Cloudflare in front of the origin,
// or a bare AWS ALB). Local development is untouched (Express's own default
// of not trusting any hop), since there is no proxy in front of it.
const resolveTrustProxy = () => {
  const raw = process.env.TRUST_PROXY;

  if (raw !== undefined && raw !== "") {
    if (/^-?\d+$/.test(raw)) return Number(raw);
    if (raw === "true") return true;
    if (raw === "false") return false;
    return raw;
  }

  return process.env.NODE_ENV === "production" ? 1 : false;
};

app.set("trust proxy", resolveTrustProxy());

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
      return (
        url.protocol === "http:" &&
        url.hostname === "localhost" &&
        Boolean(url.port)
      );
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

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "upgrade-insecure-requests": null,
      },
    },
  }),
);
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

app.use(notFound);
app.use(errorHandler);

module.exports = app;

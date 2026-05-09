require("dotenv").config();

const express = require("express");

const cors = require("cors");

const webhookRoutes =
  require("./routes/webhookRoutes");
const authRoutes = require("./routes/authRoutes");
const batchRoutes = require("./routes/batchRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const summaryRoutes = require("./routes/summaryRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());

app.use(
  "/api/webhooks",
  webhookRoutes
);

app.use(express.json());
app.use(authRoutes);
app.use(userRoutes);
app.use(batchRoutes);
app.use(sessionRoutes);
app.use(attendanceRoutes);
app.use(summaryRoutes);

app.get("/", (req, res) => {
  res.send("Server Running");
});

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running on ${PORT}`
  );
});

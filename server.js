const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: true, // Your React app URL
    credentials: true, // Allow credentials (cookies)
  })
);

app.use(
  session({
    secret: "drezzAi",
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false,
      maxAge: 1000 * 60 * 10, // 10 minutes
    }, // Set to true if using HTTPS
  })
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/faceUploads", express.static(path.join(__dirname, "faceUploads")));
app.use(
  "/backgroundUploads",
  express.static(path.join(__dirname, "backgroundUploads"))
);
app.use("/poseUploads", express.static(path.join(__dirname, "poseUploads")));
app.use("/dressedImg", express.static(path.join(__dirname, "dressedImg")));
app.use(
  "/profileImageUpload",
  express.static(path.join(__dirname, "profileImageUpload"))
);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/packages", require("./routes/packageRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));
app.use("/api/myUpload", require("./routes/myUploadRoutes"));
app.use("/api/uploadFace", require("./routes/uploadFaceRoutes"));
app.use("/api/uploadBackground", require("./routes/uploadBackgroundRoutes"));
app.use("/api/uploadPose", require("./routes/uploadPoseRoutes"));
app.use("/api/dressed", require("./routes/outFitGeneratedRoutes"));

app.get("/", (req, res) => res.send("API is running..."));

const PORT = process.env.PORT || 6000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));

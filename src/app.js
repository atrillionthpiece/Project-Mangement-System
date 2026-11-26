import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser";
const app = express();

//basic configuration 
app.use(express.json({limit : "16kb"}));
app.use(express.urlencoded({extended: true , limit: "16kb"}));
app.use(express.static("public"))
app.use(cookieParser());

//cors configuration 
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://locahost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

//Routes import 
import healthcheck from "./routes/healthcheck.router.js";
app.use("/api/v1/healthcheck", healthcheck);
import authrouter from "./routes/auth.router.js";
app.use("/api/v1/auth", authrouter);
import projectrouter from "./routes/project.router.js";
app.use("/api/v1/projects", projectrouter);
import taskrouter from "./routes/tasks.router.js"
app.use("/api/v1/tasks", taskrouter);
import noterouter from "./routes/note.router.js"
app.use("/api/v1/notes/", noterouter);

app.get("/", (req, res)=>{
    res.send("welcome to homepage");
})

export default app;
import express, { Express } from "express";
import cors from "cors";
import path from "path";
import routes from "./app.route";
import dbConnect from "./common/config/dbConnect";
import { errorHandler } from "./common/middleware/errorHandler";
import notFoundHandler from "./common/middleware/notFoundHandler";
import { json } from "stream/consumers";
console.log("hello from new code ");


class App {
  public app: Express;

  constructor() {
    this.app = express();
    this.app.use(express.json());
    this.setCors();
    // Limit request body size

    this.dbConnect();
    this.setStaticFiles(); // Add this line
    this.routes();
    this.errorHandler();
  }

  private setCors(): void {
    this.app.use(cors({
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
      allowedHeaders: ["Content-Type", "Authorization", "refresh-token"],
    }));
  }

  private async dbConnect(): Promise<void> {
    try {
      await dbConnect();
      console.log("Database connected successfully");
    } catch (error) {
      console.error("Database connection failed:", error);
      process.exit(1);
    }
  }

  // Add this method to serve static files
  // Add this method to serve static files
  private setStaticFiles(): void {
    // Serve static assets in public/
    this.app.use(express.static(path.join(__dirname, 'public')));

    // Serve uploads directory (one folder back)
    this.app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

    // Root HTML
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });
  }

  private routes(): void {
    this.app.use('/', (req, res, next) => {
      console.log(JSON.stringify({
        method: req.method,
        url: req.url,
        body: req.body,
        params: req.params,
        query: req.query
      }));
      next()
    })
    this.app.use("/test", (req, res) => {
      res.status(200).json({ message: `API is working on 17/10/2025` });
    });
    this.app.use("/api", routes);
  }

  private errorHandler(): void {
    this.app.use(errorHandler);
    this.app.use(notFoundHandler);
  }
}

export default new App().app;

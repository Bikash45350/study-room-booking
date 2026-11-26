import "express";

declare module "express" {
  interface Request {
    user?: {
      userId: string;
      role: "admin" | "student";
    };
  }
}

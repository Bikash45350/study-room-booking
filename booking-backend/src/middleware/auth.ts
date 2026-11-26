import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import User from "../models/User"

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error(
    "JWT_SECRET is not defined in environment variables"
  )
}

interface TokenPayload {
  userId: string
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({
        message: "Authentication required",
      })
      return
    }

    const token = authHeader.split(" ")[1]

    const decoded = jwt.verify(
      token,
      JWT_SECRET
    ) as TokenPayload

    /*
     * Get the latest role directly from MongoDB.
     * This prevents an old JWT role from causing
     * permission problems.
     */
    const user = await User.findById(decoded.userId).select(
      "_id role"
    )

    if (!user) {
      res.status(401).json({
        message: "User account no longer exists",
      })
      return
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
    }

    next()
  } catch (error) {
    console.error("Authentication error:", error)

    res.status(401).json({
      message: "Invalid or expired token",
    })
  }
}

export const requireRole = (
  ...roles: Array<"admin" | "student">
) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        message: "Authentication required",
      })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        message:
          "You do not have permission to perform this action",
      })
      return
    }

    next()
  }
}
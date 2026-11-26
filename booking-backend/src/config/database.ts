// src/config/database.ts
import mongoose from "mongoose";

const atlasDirectUri = (uri: string): string | null => {
  const atlasHost = "cluster0.16podwx.mongodb.net";
  if (!uri.startsWith("mongodb+srv://") || !uri.includes(`@${atlasHost}/`)) {
    return null;
  }

  const hosts = ["00", "01", "02"]
    .map((shard) => `ac-dokvxjm-shard-00-${shard}.16podwx.mongodb.net:27017`)
    .join(",");
  const directUri = uri
    .replace("mongodb+srv://", "mongodb://")
    .replace(atlasHost, hosts);
  const separator = directUri.includes("?") ? "&" : "?";

  return `${directUri}${separator}authSource=admin&replicaSet=atlas-hwg5pv-shard-0&tls=true`;
};

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI: string = process.env.MONGODB_URI || "";

    if (!mongoURI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    try {
      await mongoose.connect(mongoURI);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "";
      const fallbackUri = atlasDirectUri(mongoURI);
      const isSrvDnsFailure = /querySrv|ECONNREFUSED|EBADRESP|ETIMEOUT/.test(message);

      if (!fallbackUri || !isSrvDnsFailure) throw error;

      console.warn("MongoDB SRV lookup failed; retrying with Atlas shard hosts");
      await mongoose.connect(fallbackUri);
    }
    console.log("MongoDB connected successfully");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("MongoDB connection failed:", message);
    process.exit(1);
  }
};

export default connectDB;

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

/**
 * Builds a human-readable S3 folder name for an order: customer name, the
 * order's creation date/time, and a short hash of the order id (kept stable
 * across repeat quotation/invoice sends since it's derived from createdAt/id,
 * not the current time).
 */
export function buildOrderFolderName(order) {
  const namePart =
    (order.fullName || "customer")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "customer";
  const created = new Date(order.createdAt || Date.now());
  const datePart = created.toISOString().slice(0, 10); // YYYY-MM-DD
  const timePart = created.toISOString().slice(11, 19).replace(/:/g, ""); // HHMMSS
  const shortHash = (order.id || "").replace(/-/g, "").slice(0, 6) || Math.random().toString(36).slice(2, 8);
  return `${namePart}_${datePart}_${timePart}_${shortHash}`;
}

const s3 = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Uploads a Buffer to S3 and returns the public URL.
 */
export async function uploadToS3(buffer, key, contentType = "application/pdf") {
  const bucket = process.env.AWS_S3_BUCKET;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }),
  );

  // Return the public URL (bucket must allow public-read or use CloudFront)
  return `https://${bucket}.s3.${process.env.AWS_REGION || "ap-south-1"}.amazonaws.com/${key}`;
}

import express from "express";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY
  }
});

app.post("/location", async (req, res) => {
  try {
    const { deviceId, lat, lng } = req.body;

    if (!deviceId || !lat || !lng) {
      return res.status(400).json({ success: false });
    }

    const payload = {
      deviceId,
      lat,
      lng,
      updatedAt: new Date().toISOString()
    };

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: `webstaging/data/trucks/${deviceId}.json`,
        Body: JSON.stringify(payload),
        ContentType: "application/json"
      })
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

app.listen(process.env.PORT, () => {
  console.log("Truck relay running");
});

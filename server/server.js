const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 5000;

// Hugging Face IDM-VTON client
let gradioClientPromise = null;

async function getGradioClient() {
  if (!gradioClientPromise) {
    gradioClientPromise = (async () => {
      const { Client } = await import("@gradio/client");

      return await Client.connect("yisol/IDM-VTON", {
        status_callback: (status) => {
          console.log("IDM-VTON Space status:", status);
        }
      });
    })().catch((error) => {
      gradioClientPromise = null;
      throw error;
    });
  }

  return gradioClientPromise;
}

// Middleware
app.use(cors({
  origin: [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://stylemate-ai-web.vercel.app"
]
}));

app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  }
});

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Amazon StyleMate Backend!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "StyleMate Backend is running!",
    status: "OK",
    model: "IDM-VTON"
  });
});
// Fetch clothing image through backend
app.get("/api/clothing-image", async (req, res) => {
  try {
    const imageUrl = req.query.url;

    if (!imageUrl) {
      return res.status(400).send("Image URL is required");
    }

    const parsedUrl = new URL(imageUrl);

    if (
      parsedUrl.protocol !== "https:" ||
      parsedUrl.hostname !== "images.unsplash.com"
    ) {
      return res.status(400).send("Invalid image URL");
    }

    const response = await fetch(imageUrl);

    if (!response.ok) {
      return res.status(502).send("Could not fetch clothing image");
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/")) {
      return res.status(400).send("URL did not return an image");
    }

    const imageBuffer = Buffer.from(await response.arrayBuffer());

    res.set("Content-Type", contentType);
    res.send(imageBuffer);

  } catch (error) {
    console.error("Clothing image fetch error:", error);
    res.status(500).send("Failed to fetch clothing image");
  }
});
// Virtual Try-On
app.post(
  "/api/try-on",
  upload.fields([
    { name: "personImage", maxCount: 1 },
    { name: "clothingImage", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const person = req.files?.personImage?.[0];
      const clothing = req.files?.clothingImage?.[0];

      if (!person || !clothing) {
        return res.status(400).json({
          success: false,
          message: "Please upload both person and clothing images."
        });
      }

      console.log("Connecting to IDM-VTON...");

      const { handle_file } = await import("@gradio/client");
      const client = await getGradioClient();

      // Convert uploaded buffers into File objects
      const personFile = new File(
        [person.buffer],
        person.originalname,
        { type: person.mimetype }
      );

      const clothingFile = new File(
        [clothing.buffer],
        clothing.originalname,
        { type: clothing.mimetype }
      );

      console.log("Uploading images to IDM-VTON...");

      // IDM-VTON expects an ImageEditor dictionary
      const personImage = handle_file(personFile);
      const clothingImage = handle_file(clothingFile);

      console.log("Starting virtual try-on...");

      const result = await client.predict("/tryon", {
        dict: {
          background: personImage,
          layers: [],
          composite: null
        },
        garm_img: clothingImage,
        garment_des: req.body.garmentDescription || "Clothing garment. Preserve its original design, colour, pattern and sleeve length.",
        is_checked: true,
        is_checked_crop: false,
        denoise_steps: 30,
        seed: 42
      });

      console.log("IDM-VTON completed.");

      // First output is the generated try-on image.
      const output = result.data?.[0];

      const imageUrl =
        typeof output === "string"
          ? output
          : output?.url;

      if (!imageUrl) {
        console.error("Unexpected IDM-VTON response:", result.data);

        return res.status(502).json({
          success: false,
          message: "The model did not return an output image."
        });
      }

      return res.json({
        success: true,
        message: "Virtual try-on completed successfully!",
        imageUrl
      });

    } catch (error) {
      console.error("IDM-VTON ERROR:", error);

      return res.status(500).json({
        success: false,
        message: error?.message || "Virtual try-on failed."
      });
    }
  }
);

// Style recommendations
app.post("/api/recommendations", (req, res) => {
  const { gender, occasion, preferredColor } = req.body;

  if (!gender || !occasion || !preferredColor) {
    return res.status(400).json({
      success: false,
      message: "Please provide gender, occasion and preferredColor."
    });
  }

  const recommendations = [
    {
      name: `${preferredColor} Shirt`,
      category: "Shirt",
      occasion,
      gender
    },
    {
      name: "Classic Denim Jeans",
      category: "Bottomwear",
      occasion,
      gender
    },
    {
      name: "Casual Sneakers",
      category: "Footwear",
      occasion,
      gender
    }
  ];

  return res.json({
    success: true,
    message: "Style recommendations generated!",
    recommendations
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("SERVER REQUEST ERROR:", error);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(error.status || 500).json({
    success: false,
    message: error.message || "Server error."
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`StyleMate server running on port ${PORT}`);
});

server.on("error", (error) => {
  console.error("SERVER START ERROR:", error);
});
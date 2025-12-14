require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// 👉 THIS SERVES index.html
app.use(express.static(path.join(__dirname, "public")));

app.post("/process", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt missing" });
    }

    const aiResponse = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.MODEL,
        messages: [
          { role: "system", content: "Write a long SEO blog in markdown." },
          { role: "user", content: prompt }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
      }
    );

    const blog = aiResponse.data.choices[0].message.content;

    res.json({
      status: "success",
      blog: blog
    });

  } catch (error) {
    console.error(error.response?.data || error);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Voice2Blog server is running");
});

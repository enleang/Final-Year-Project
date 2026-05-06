// backend/routes/testEmail.js
import express from "express";
import transporter from "../config/email.js";

const router = express.Router();

router.get("/test-email", async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // send to yourself first
      subject: "Test Email",
      text: "Your email setup is working!",
    });

    res.send("Email sent successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Email failed");
  }
});

export default router;
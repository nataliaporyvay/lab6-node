require("dotenv").config();

const express = require("@feathersjs/express");
const feathers = require("@feathersjs/feathers");
const path = require("path");
const { Resend } = require("resend");

const app = express(feathers());

const resend = new Resend(process.env.RESEND_API_KEY);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/contact", async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      success: false,
      error: "Заповніть всі обов'язкові поля"
    });
  }

  try {
    const data = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: "nataliaporyvay06@gmail.com",
      subject: `Нове повідомлення: ${subject}`,
      html: `
        <h2>Нове повідомлення з сайту</h2>
        <p><strong>Ім'я:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Телефон:</strong> ${phone || "Не вказано"}</p>
        <p><strong>Повідомлення:</strong></p>
        <p>${message}</p>
      `
    });

    console.log("Лист відправлено:", data);

    res.json({
      success: true,
      message: "Форму відправлено!"
    });

  } catch (error) {
    console.error("ПОМИЛКА:", error);

    res.status(500).json({
      success: false,
      error: "Помилка відправки"
    });
  }
});

app.listen(3000, () => {
  console.log("Server running: http://localhost:3000");
});
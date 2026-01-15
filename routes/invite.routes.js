const express = require('express');
const router = express.Router();
const { sendEmail } = require('../services/brevo.service');

router.post('/send-test-mail', async (req, res) => {
  try {
    const { email } = req.body;

    const html = `
      <h2>Hello </h2>
      <p>This is a Brevo POC test email.</p>
      <p><b>Aerohyre Team</b></p>
    `;

    await sendEmail({
      to: email,
      subject: 'Brevo POC Test Mail',
      html
    });

    res.json({ success: true, message: 'Email sent successfully' });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;

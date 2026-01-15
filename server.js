require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sendEmail } = require('./services/brevo.service');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });
const app = express();

app.use(cors());
app.use(express.json());

console.log('SERVER FILE STARTED');

app.get('/', (req, res) => {
  res.send('Brevo POC Server Running');
});

/* ---------- SINGLE INVITE ---------- */
app.post('/api/send-invite', async (req, res) => {
  try {
    const { email, name, role } = req.body;

    await sendEmail({
      to: email,
      name,
      role
    });

    res.json({ success: true, message: 'Invitation sent' });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ success: false });
  }
});

/* ---------- BULK JSON INVITE ---------- */
app.post('/api/send-bulk-invite', async (req, res) => {
  const users = req.body.users;

  if (!Array.isArray(users)) {
    return res.status(400).json({ error: 'Users must be an array' });
  }

  let success = 0;
  let failed = 0;

  for (const user of users) {
    try {
      await sendEmail({
        to: user.email,
        name: user.name,
        role: user.role
      });

      success++;
      await new Promise(r => setTimeout(r, 500));

    } catch (err) {
      failed++;
      console.error(
        `Failed for ${user.email}:`,
        err.response?.data || err.message
      );
    }
  }

  res.json({ success: true, sent: success, failed });
});

/* ---------- CSV UPLOAD INVITE ---------- */
app.post(
  '/api/upload-csv-invite',
  upload.single('file'),
  async (req, res) => {

    const users = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        users.push({
          email: row.email,
          name: row.name,
          role: row.role
        });
      })
      .on('end', async () => {

        let success = 0;
        let failed = 0;

        for (const user of users) {
          try {
            await sendEmail({
              to: user.email,
              name: user.name,
              role: user.role
            });

            success++;
            await new Promise(r => setTimeout(r, 500));

          } catch (err) {
            failed++;
            console.error(
              `Failed for ${user.email}:`,
              err.response?.data || err.message
            );
          }
        }

        fs.unlinkSync(req.file.path);

        res.json({
          success: true,
          total: users.length,
          sent: success,
          failed
        });
      });
  }
);

app.listen(3000, () => {
  console.log('Server listening on port 3000');
});

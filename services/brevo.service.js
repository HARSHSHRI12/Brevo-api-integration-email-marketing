const axios = require('axios');
const fs = require('fs');
const path = require('path');

exports.sendEmail = async ({ to, name, role }) => {
  // 1️ Template path
  const templatePath = path.join(__dirname, '../templates/invite.html');

  // 2️ Safety checks
  if (!fs.existsSync(templatePath)) {
    throw new Error('invite.html template not found');
  }

  let html = fs.readFileSync(templatePath, 'utf8');

  if (!html || html.trim() === '') {
    throw new Error('HTML template is empty');
  }

  // 3️ Replace BeeFree variables safely
  html = html
    .replace('{{name}}', name || 'User')
    .replace('{{role}}', role || 'Member')
    .replace('{{invite_link}}', 'https://aerohyre.com/webinar/');

  try {
    // 4️ Send email via Brevo Transactional API
    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      {
        sender: {
          name: 'Aerohyre POC',
          email: 'hshrivastava559@gmail.com' //  VERIFIED SENDER
        },
        to: [{ email: to }],
        subject: 'Aerohyre Invitation',
        htmlContent: html
      },
      {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'accept': 'application/json',
          'content-type': 'application/json'
        }
      }
    );

    console.log('Brevo success:', response.data);
    return response.data;

  } catch (err) {
    console.error(
      'Brevo error:',
      err.response?.data || err.message
    );
    throw err;
  }
};

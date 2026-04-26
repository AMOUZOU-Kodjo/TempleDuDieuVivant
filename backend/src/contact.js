// server.js ou contact.js
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Vérifier la connexion
transporter.verify((error, success) => {
  if (error) {
    console.error('Erreur de configuration email:', error);
  } else {
    console.log('Serveur email prêt à envoyer des messages');
  }
});

// Générer un ID de suivi
function generateTrackingId() {
  return `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase();
}

// Envoyer un email à l'admin
async function sendAdminEmail(data, trackingId) {
  const { fullName, email, phone, subject, message } = data;
  
  const adminEmailContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; }
        .header { background: linear-gradient(135deg, #1e3c72, #2a5298); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { padding: 20px; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #2a5298; }
        .value { margin-top: 5px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
        .footer { text-align: center; padding: 15px; font-size: 12px; color: #666; border-top: 1px solid #ddd; }
        .tracking { background: #e8f4f8; padding: 10px; text-align: center; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>📬 Nouveau message de contact</h2>
        </div>
        <div class="content">
          <div class="field">
            <div class="label">👤 Nom complet</div>
            <div class="value">${escapeHtml(fullName)}</div>
          </div>
          <div class="field">
            <div class="label">📧 Email</div>
            <div class="value">${escapeHtml(email)}</div>
          </div>
          <div class="field">
            <div class="label">📞 Téléphone</div>
            <div class="value">${escapeHtml(phone || 'Non renseigné')}</div>
          </div>
          <div class="field">
            <div class="label">📝 Sujet</div>
            <div class="value">${escapeHtml(subject)}</div>
          </div>
          <div class="field">
            <div class="label">💬 Message</div>
            <div class="value">${escapeHtml(message).replace(/\n/g, '<br>')}</div>
          </div>
          <div class="tracking">
            <strong>🔍 ID de suivi :</strong> ${trackingId}
          </div>
        </div>
        <div class="footer">
          <p>Message envoyé via le formulaire de contact de l'église</p>
          <p>${new Date().toLocaleString('fr-FR')}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Formulaire Contact Église" <${process.env.EMAIL_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `📬 Nouveau message: ${subject}`,
    html: adminEmailContent,
    replyTo: email,
  };

  return transporter.sendMail(mailOptions);
}

// Envoyer un accusé de réception à l'utilisateur
async function sendAckEmail(data, trackingId) {
  const { fullName, email, subject } = data;
  
  const ackEmailContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; }
        .header { background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { padding: 20px; }
        .tracking { background: #f0fdf4; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0; border: 1px solid #22c55e; }
        .footer { text-align: center; padding: 15px; font-size: 12px; color: #666; border-top: 1px solid #ddd; }
        .button { display: inline-block; background: #22c55e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>✅ Accusé de réception</h2>
        </div>
        <div class="content">
          <p>Bonjour <strong>${escapeHtml(fullName)}</strong>,</p>
          <p>Nous avons bien reçu votre message concernant : <strong>${escapeHtml(subject)}</strong>.</p>
          <p>Notre équipe vous répondra dans les plus brefs délais (sous 24 à 48h).</p>
          
          <div class="tracking">
            <strong>🔍 Votre ID de suivi :</strong><br>
            <code style="font-size: 16px; margin-top: 8px; display: inline-block;">${trackingId}</code>
            <p style="font-size: 12px; margin-top: 10px;">Conservez cet identifiant pour toute demande de suivi.</p>
          </div>
          
          <p>En attendant, nous vous invitons à :</p>
          <ul>
            <li>📖 Consulter nos prochains événements</li>
            <li>🎥 Regarder nos cultes en ligne</li>
            <li>📱 Nous suivre sur les réseaux sociaux</li>
          </ul>
          
          <p style="text-align: center; margin-top: 30px;">
            <a href="https://votre-site.com" class="button">Visiter notre site</a>
          </p>
          
          <p>Que Dieu vous bénisse abondamment !</p>
          <p>🙏 <strong>Église Temple du Dieu Vivant</strong></p>
        </div>
        <div class="footer">
          <p>Ceci est un message automatique, merci de ne pas y répondre.</p>
          <p>© ${new Date().getFullYear()} Église Temple du Dieu Vivant - Tous droits réservés</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Église Temple du Dieu Vivant" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `✅ Accusé de réception: ${subject}`,
    html: ackEmailContent,
  };

  return transporter.sendMail(mailOptions);
}

// Utilitaire pour échapper le HTML
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Endpoint de contact
app.post('/api/contact', async (req, res) => {
  const { fullName, email, phone, subject, message, website } = req.body;
  
  // Vérification honeypot (anti-spam)
  if (website && website.trim() !== '') {
    console.log('Honeypot détecté - spam rejeté');
    return res.status(200).json({ 
      acknowledged: false, 
      message: 'Message rejeté (spam)' 
    });
  }
  
  // Validation des champs requis
  if (!fullName || !email || !subject || !message) {
    return res.status(400).json({ 
      error: 'Tous les champs requis doivent être remplis' 
    });
  }
  
  // Validation du format email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      error: 'Format d\'email invalide' 
    });
  }
  
  const trackingId = generateTrackingId();
  
  try {
    // 1. Envoyer l'email à l'admin (phipsipy@gmail.com)
    await sendAdminEmail(req.body, trackingId);
    console.log(`Email admin envoyé pour ${trackingId}`);
    
    // 2. Envoyer l'accusé de réception à l'utilisateur
    await sendAckEmail(req.body, trackingId);
    console.log(`Accusé de réception envoyé à ${email}`);
    
    // 3. Sauvegarder dans la base de données (optionnel)
    // await saveToDatabase(req.body, trackingId, 'SUCCESS');
    
    res.status(200).json({
      success: true,
      acknowledged: true,
      trackingId: trackingId,
      message: 'Message envoyé avec succès'
    });
    
  } catch (error) {
    console.error('Erreur lors de l\'envoi:', error);
    
    res.status(500).json({
      error: 'Erreur lors de l\'envoi du message',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Endpoint pour vérifier le statut d'un message
app.get('/api/contact/status/:trackingId', async (req, res) => {
  const { trackingId } = req.params;
  
  try {
    // Récupérer le statut depuis la base de données
    // const status = await getMessageStatus(trackingId);
    
    res.json({
      trackingId,
      status: 'sent',
      date: new Date().toISOString()
    });
  } catch (error) {
    res.status(404).json({ error: 'Message non trouvé' });
  }
});

// Démarrer le serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
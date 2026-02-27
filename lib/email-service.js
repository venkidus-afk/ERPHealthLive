// Email service using Nodemailer
import nodemailer from 'nodemailer';

let transporter = null;

function initializeTransporter() {
  if (transporter) return transporter;

  // Gmail configuration (requires app-specific password)
  if (process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  } else {
    // Fallback for development/testing
    console.warn('⚠️ Email service not configured. Set SMTP_USER and SMTP_PASSWORD in .env');
    return null;
  }

  return transporter;
}

export async function sendSamplePack(email) {
  const trans = initializeTransporter();
  if (!trans) {
    console.log('📧 Sample pack requested for:', email);
    return { success: false, message: 'Email service not configured' };
  }

  try {
    const mailOptions = {
      from: process.env.SMTP_USER || 'noreply@erp-health.com',
      to: email,
      subject: 'Your Tier C Sample Pack - ERP Health Check',
      html: generateSamplePackHTML(),
    };

    const info = await trans.sendMail(mailOptions);
    console.log('✅ Sample pack email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending sample pack email:', error);
    return { success: false, error: error.message };
  }
}

export async function sendAssessmentResults(email, data) {
  const trans = initializeTransporter();
  if (!trans) {
    console.log('📧 Assessment results would be sent to:', email);
    return { success: false, message: 'Email service not configured' };
  }

  try {
    const mailOptions = {
      from: process.env.SMTP_USER || 'noreply@erp-health.com',
      to: email,
      subject: `Your ERP Cloud Readiness Score: ${data.overallScore}/100`,
      html: generateEmailHTML(data),
    };

    const info = await trans.sendMail(mailOptions);
    console.log('✅ Assessment results email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending assessment email:', error);
    return { success: false, error: error.message };
  }
}

function generateSamplePackHTML() {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #0066cc;">Your Tier C Sample Pack</h1>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2>What's Included:</h2>
        <ul style="line-height: 1.8;">
          <li><strong>Executive Summary Template</strong> - Ready-to-use format for leadership</li>
          <li><strong>Technical Debt Report</strong> - Real example of assessment findings</li>
          <li><strong>90-Day Roadmap</strong> - Prioritized implementation plan</li>
          <li><strong>Cloud Readiness Scorecard</strong> - Sample scoring breakdown</li>
        </ul>
      </div>
      
      <p style="color: #666;">A specialist will follow up within 24 hours to discuss your specific needs.</p>
      
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply directly.</p>
    </div>
  `;
}

function generateAssessmentEmailHTML(data) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>Your ERP Cloud Readiness Assessment Results</h1>
      
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2>Overall Health Score: ${data.overallScore}/100</h2>
        <h3>Cloud Decision: ${data.decision}</h3>
      </div>
      
      <h3>Top Risks:</h3>
      <ul>
        ${data.topRisks?.slice(0, 5).map(risk => `
          <li><strong>${risk.qid}:</strong> ${risk.text}</li>
        `).join('')}
      </ul>
      
      <p>Login to view your complete assessment and download the Executive 1-Pager PDF.</p>
      
      <a href="${process.env.NEXT_PUBLIC_BASE_URL}/results/${data.assessmentId}" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; 
                text-decoration: none; border-radius: 6px; margin: 20px 0;">
        View Full Results
      </a>
      
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="font-size: 12px; color: #999;">This is an automated email. Please do not reply directly.</p>
    </div>
  `;
}
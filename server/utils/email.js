import nodemailer from 'nodemailer'
import { config } from '../config/index.js'

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!config.email.user || !config.email.pass) {
    console.info('📧 Email skipped (no SMTP configured):', subject, '→', to)
    return
  }
  const transporter = nodemailer.createTransport({
    host: config.email.host,
    port: +config.email.port,
    secure: false,
    auth: { user: config.email.user, pass: config.email.pass },
  })
  await transporter.sendMail({ from: config.email.from, to, subject, text, html })
}

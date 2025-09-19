import dotenv from "dotenv"
dotenv.config()
import nodemailer from "nodemailer"


class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: "gmail", // или другой email сервис
      auth: {
        user: process.env.EMAIL_USER, // ваш email
        pass: process.env.EMAIL_PASS, // пароль приложения
      },
    })
  }

  async sendWelcomeEmail(userEmail, userName) {
    const mailOptions = {
      from: process.env.SMTP_FROM || "noreply@sportshoes.com",
      to: userEmail,
      subject: "Добро пожаловать в SportShoes!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #14b8a6, #0891b2); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">SportShoes</h1>
          </div>
          <div style="padding: 30px; background: #f9fafb;">
            <h2 style="color: #1f2937;">Добро пожаловать, ${userName}!</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              Спасибо за регистрацию в SportShoes! Теперь вы можете:
            </p>
            <ul style="color: #4b5563; line-height: 1.8;">
              <li>Отслеживать свои заказы</li>
              <li>Сохранять товары в избранное</li>
              <li>Получать персональные скидки</li>
              <li>Быстро оформлять заказы</li>
            </ul>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/profile" 
                 style="background: #14b8a6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Перейти в личный кабинет
              </a>
            </div>
          </div>
          <div style="background: #e5e7eb; padding: 20px; text-align: center; color: #6b7280; font-size: 14px;">
            © 2025 SportShoes. Все права защищены.
          </div>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      console.log("Welcome email sent successfully")
    } catch (error) {
      console.error("Error sending welcome email:", error)
    }
  }

  async sendOrderConfirmation(order, userEmail) {
    const itemsHtml = order.items
      .map(
        (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">
          <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;">
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb;">
          <strong>${item.name}</strong><br>
          <span style="color: #6b7280;">Размер: ${item.size}, Цвет: ${item.color}</span>
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: center;">
          ${item.quantity}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right;">
          ${item.price} €
        </td>
      </tr>
    `,
      )
      .join("")

    const mailOptions = {
      from: process.env.EMAIL_USER || "noreply@sportshoes.com",
      to: userEmail,
      subject: `Подтверждение заказа ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #14b8a6, #0891b2); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">SportShoes</h1>
          </div>
          <div style="padding: 30px; background: #f9fafb;">
            <h2 style="color: #1f2937;">Спасибо за ваш заказ!</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              Ваш заказ <strong>${order.orderNumber}</strong> успешно оформлен и принят в обработку.
            </p>
            
            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #1f2937;">Детали заказа:</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: #f3f4f6;">
                    <th style="padding: 10px; text-align: left;">Товар</th>
                    <th style="padding: 10px; text-align: left;">Описание</th>
                    <th style="padding: 10px; text-align: center;">Кол-во</th>
                    <th style="padding: 10px; text-align: right;">Цена</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
              <div style="text-align: right; margin-top: 20px; padding-top: 20px; border-top: 2px solid #14b8a6;">
                <strong style="font-size: 18px; color: #1f2937;">Итого: ${order.total} €</strong>
              </div>
            </div>

            <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #1f2937;">Адрес доставки:</h3>
              <p style="color: #4b5563; margin: 0;">
                ${order.shippingAddress.fullName}<br>
                ${order.shippingAddress.address}<br>
                ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}
              </p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/orders" 
                 style="background: #14b8a6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 10px;">
                Отследить заказ
              </a>
              <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/profile" 
                 style="background: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Личный кабинет
              </a>
            </div>

            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              Мы отправим вам уведомление, когда заказ будет отправлен. 
              Если у вас есть вопросы, свяжитесь с нашей службой поддержки.
            </p>
          </div>
          <div style="background: #e5e7eb; padding: 20px; text-align: center; color: #6b7280; font-size: 14px;">
            © 2025 SportShoes. Все права защищены.
          </div>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      console.log("Order confirmation email sent successfully to:", userEmail)
    } catch (error) {
      console.error("Error sending order confirmation email:", error)
      throw error
    }
  }

  async sendOrderStatusUpdate(order, userEmail, newStatus) {
    const statusMessages = {
      processing: "Ваш заказ обрабатывается",
      shipped: "Ваш заказ отправлен",
      delivered: "Ваш заказ доставлен",
      cancelled: "Ваш заказ отменен",
    }

    const mailOptions = {
      from: process.env.EMAIL_USER || "noreply@sportshoes.com",
      to: userEmail,
      subject: `Обновление статуса заказа ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #14b8a6, #0891b2); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">SportShoes</h1>
          </div>
          <div style="padding: 30px; background: #f9fafb;">
            <h2 style="color: #1f2937;">${statusMessages[newStatus]}</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              Статус вашего заказа <strong>${order.orderNumber}</strong> изменился на: <strong>${newStatus}</strong>
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/profile/orders" 
                 style="background: #14b8a6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Посмотреть заказ
              </a>
            </div>
          </div>
        </div>
      `,
    }

    try {
      await this.transporter.sendMail(mailOptions)
      console.log("Order status update email sent successfully")
    } catch (error) {
      console.error("Error sending order status update email:", error)
    }
  }
}

export default new EmailService()

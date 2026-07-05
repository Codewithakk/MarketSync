// const nodemailer = require("nodemailer");

// const sendMail = async (options) => {
//   const isActivation = !!options.activationUrl;
//   const isSeller =
//     options.subject && options.subject.toLowerCase().includes("seller");
//   const entityLabel = isSeller ? "Seller Account" : "Account";
//   const entityLabelLower = isSeller ? "seller account" : "account";

//   const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST,
//     port: process.env.SMTP_PORT,
//     service: process.env.SMTP_SERVICE,
//     auth: {
//       user: process.env.SMTP_MAIL,
//       pass: process.env.SMTP_PASS,
//     },
//   });

//   const mainColor = "#374151";
//   const buttonColor = "#1f2937";
//   const buttonHover = "##E0E0E0";

//   let html;
//   if (isActivation) {
//     html = `
//       <div style="font-family: Arial, sans-serif; background: #f9fafb; padding: 40px 0;">
//         <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px #0000000d; overflow: hidden;">
//           <div style="background: ${mainColor}; padding: 24px 0; text-align: center;">
//             <h1 style="color: #fff; margin: 0; font-size: 2rem;">MarketSync Marketplace</h1>
//           </div>
//           <div style="padding: 32px;">
//             <h2 style="color: ${mainColor}; margin-top: 0;">Activate your ${entityLabelLower}</h2>
//             <p style="color: #374151; font-size: 1rem;">
//               Hello <b>${options.name || "there"}</b>,
//             </p>
//             <p style="color: #374151; font-size: 1rem;">
//               Thank you for registering on our marketplace! Please click the button below to activate your ${entityLabelLower}.
//             </p>
//             <div style="text-align: center; margin: 32px 0;">
//               <a href="${options.activationUrl}"
//                 style="background: ${buttonColor}; color: #fff; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 1rem; display: inline-block; transition: background 0.2s;"
//                 onmouseover="this.style.background='${buttonHover}'"
//                 onmouseout="this.style.background='${buttonColor}'"
//               >
//                 Activate ${entityLabel}
//               </a>
//             </div>
//             <p style="color: #6b7280; font-size: 0.95rem;">
//               If you did not create a ${entityLabelLower}, you can safely ignore this email.
//             </p>
//           </div>
//           <div style="background: #f3f4f6; padding: 16px; text-align: center; color: #9ca3af; font-size: 0.9rem;">
//             &copy; ${new Date().getFullYear()} MarketSync Marketplace. All rights reserved.
//           </div>
//         </div>
//       </div>
//     `;
//   } else {
//     html = `
//       <div style="font-family: Arial, sans-serif; background: #f9fafb; padding: 40px 0;">
//         <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px #0000000d; overflow: hidden;">
//           <div style="background: ${mainColor}; padding: 24px 0; text-align: center;">
//             <h1 style="color: #fff; margin: 0; font-size: 2rem;">MarketSync Marketplace</h1>
//           </div>
//           <div style="padding: 32px;">
//             <p style="color: #374151; font-size: 1rem;">
//               ${options.message}
//             </p>
//           </div>
//           <div style="background: #f3f4f6; padding: 16px; text-align: center; color: #9ca3af; font-size: 0.9rem;">
//             &copy; ${new Date().getFullYear()} MarketSync Marketplace. All rights reserved.
//           </div>
//         </div>
//       </div>
//     `;
//   }

//   const mailOptions = {
//     from: process.env.SMTP_MAIL,
//     to: options.email,
//     subject: options.subject,
//     text: options.message || options.text,
//     html,
//   };

//   await transporter.sendMail(mailOptions);
// };

// module.exports = sendMail;

/**
 * Send email using Brevo REST API
 */
const sendEmail = async (to, subject, htmlContent, options = {}) => {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: options.senderName || process.env.SENDER_NAME || "MarketSync Marketplace",
          email: options.senderEmail || process.env.SENDER_EMAIL,
        },
        to: [{ email: to }],
        subject,
        htmlContent,
        ...(options.replyTo && {
          replyTo: {
            email: options.replyTo,
          },
        }),
        ...(options.cc && {
          cc: options.cc.map((email) => ({ email })),
        }),
        ...(options.bcc && {
          bcc: options.bcc.map((email) => ({ email })),
        }),
        ...(options.attachment && {
          attachment: options.attachment,
        }),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Brevo Error:", data);
      throw new Error(data.message || "Failed to send email");
    }

    console.log("Email sent successfully");
    return data;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

console.log("Brevo API Key:", process.env.BREVO_API_KEY);
console.log("Sender Email:", process.env.SENDER_EMAIL);
console.log("Sender Name:", process.env.SENDER_NAME);
/**
 * Send mail - Main function for MarketSync Marketplace
 * Replaces nodemailer implementation with Brevo
 */
const sendMail = async (options) => {
  const isActivation = !!options.activationUrl;
  const isSeller = options.subject && options.subject.toLowerCase().includes("seller");
  const entityLabel = isSeller ? "Seller Account" : "Account";
  const entityLabelLower = isSeller ? "seller account" : "account";

  const mainColor = "#374151";
  const buttonColor = "#1f2937";
  const buttonHover = "#E0E0E0";

  let htmlContent;
  if (isActivation) {
    htmlContent = `
            <div style="font-family: Arial, sans-serif; background: #f9fafb; padding: 40px 0;">
                <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px #0000000d; overflow: hidden;">
                    <div style="background: ${mainColor}; padding: 24px 0; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 2rem;">MarketSync Marketplace</h1>
                    </div>
                    <div style="padding: 32px;">
                        <h2 style="color: ${mainColor}; margin-top: 0;">Activate your ${entityLabelLower}</h2>
                        <p style="color: #374151; font-size: 1rem;">
                            Hello <b>${options.name || "there"}</b>,
                        </p>
                        <p style="color: #374151; font-size: 1rem;">
                            Thank you for registering on our marketplace! Please click the button below to activate your ${entityLabelLower}.
                        </p>
                        <div style="text-align: center; margin: 32px 0;">
                            <a href="${options.activationUrl}"
                                style="background: ${buttonColor}; color: #fff; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 1rem; display: inline-block; transition: background 0.2s;"
                                onmouseover="this.style.background='${buttonHover}'"
                                onmouseout="this.style.background='${buttonColor}'"
                            >
                                Activate ${entityLabel}
                            </a>
                        </div>
                        <p style="color: #6b7280; font-size: 0.95rem;">
                            If you did not create a ${entityLabelLower}, you can safely ignore this email.
                        </p>
                    </div>
                    <div style="background: #f3f4f6; padding: 16px; text-align: center; color: #9ca3af; font-size: 0.9rem;">
                        &copy; ${new Date().getFullYear()} MarketSync Marketplace. All rights reserved.
                    </div>
                </div>
            </div>
        `;
  } else {
    htmlContent = `
            <div style="font-family: Arial, sans-serif; background: #f9fafb; padding: 40px 0;">
                <div style="max-width: 480px; margin: auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px #0000000d; overflow: hidden;">
                    <div style="background: ${mainColor}; padding: 24px 0; text-align: center;">
                        <h1 style="color: #fff; margin: 0; font-size: 2rem;">MarketSync Marketplace</h1>
                    </div>
                    <div style="padding: 32px;">
                        <p style="color: #374151; font-size: 1rem;">
                            ${options.message}
                        </p>
                    </div>
                    <div style="background: #f3f4f6; padding: 16px; text-align: center; color: #9ca3af; font-size: 0.9rem;">
                        &copy; ${new Date().getFullYear()} MarketSync Marketplace. All rights reserved.
                    </div>
                </div>
            </div>
        `;
  }

  // Send email using Brevo
  return sendEmail(
    options.email,
    options.subject,
    htmlContent,
    {
      senderName: options.senderName || process.env.SENDER_NAME || "MarketSync Marketplace",
      senderEmail: options.senderEmail || process.env.SENDER_EMAIL,
      replyTo: options.replyTo,
      cc: options.cc,
      bcc: options.bcc,
      attachment: options.attachment,
    }
  );
};

module.exports = sendMail;
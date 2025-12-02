import nodemailer from "nodemailer";
import config from "../config/config"; // Assuming you have a config file to store email credentials

const transporter = nodemailer.createTransport({
  host: config.email.host as string,
  port: config.email.port as number,
  secure: false as boolean,
  auth: {
    user: config.email.user as string,
    pass:  config.email.pass as string,
  }
});

const sendOtpEmail = async (to: string, otp: string): Promise<void> => {
  const mailOptions = {
    from: `"Your App Name" <${config.email.user}>`, // sender address
    to: to, // list of receivers
    subject: "Your OTP Code", // Subject line
    text: `Your OTP code is ${otp}`, // plain text body
    html: `<p>Your OTP code is <b>${otp}</b></p>`, // html body
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("OTP email sent successfully");
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw new Error("Failed to send OTP email");
  }
};


export default sendOtpEmail;

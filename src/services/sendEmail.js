import nodemailer from "nodemailer";

const sendEmail = async ({
    to,
    subject,
    html
}) => {

    try {

        const transporter =nodemailer.createTransport({

                //service: "gmail",
                 host: "smtp.gmail.com",
                 port: 587,
                 secure: false,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }

            });

        const mailOptions = {

            from: process.env.EMAIL_USER,
            to,
            subject,
            html

        };

        await transporter.sendMail(mailOptions);

        console.log("Email sent successfully");

    }
    catch (error) {

        console.error("Email sending failed:", error);

        throw new Error("Email could not be sent");

    }

};

export {
    sendEmail
} 

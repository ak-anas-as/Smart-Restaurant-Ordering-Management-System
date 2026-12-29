export const sendOtpSms = async (phone, otp) => {

  const apiKey = process.env.FAST2SMS_API_KEY;

  if (!apiKey) {
    console.log(`[TEST MODE] OTP for ${phone}: ${otp}`);
    return true;
  }

  try {
    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        route: "q",
        message: `Your login OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
        numbers: phone
      })
    });

    const data = await response.json();
    console.log("Fast2SMS response:", data);

    return data.return === true;
  } catch (error) {
    console.log("Fast2SMS error:", error.message);
    return false;
  }
};
// generate otp for password reset
export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// verify otp
export function verifyOTP(inputOTP, actualOTP) {
    return inputOTP === actualOTP;
}
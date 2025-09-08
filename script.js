const messageEl = document.getElementById('message');
const otpSection = document.getElementById('otp-section');
const verifyBtn = document.getElementById('verify-btn');
const sendBtn = document.getElementById('send-btn');

async function sendOTP() {
    const email = document.getElementById('email').value.trim();
    if (!email) {
        showMessage("Please enter your email.", 'error');
        return;
    }
    
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';

    try {
        const res = await fetch("/send-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (data.ok) {
            showMessage("OTP sent successfully! Check your inbox.", 'success');
            otpSection.style.display = 'block';
            verifyBtn.style.display = 'block';
            sendBtn.style.display = 'none';
        } else {
            showMessage("Error: " + data.error, 'error');
            sendBtn.disabled = false;
            sendBtn.textContent = 'Send OTP';
        }
    } catch {
        showMessage("Cannot connect to server. Please try again.", 'error');
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send OTP';
    }
}

async function verifyOTP() {
    const email = document.getElementById('email').value.trim();
    const otp = document.getElementById('otp').value.trim();
    
    if (!email || !otp) {
        showMessage("Please enter both email and OTP.", 'error');
        return;
    }
    
    verifyBtn.disabled = true;
    verifyBtn.textContent = 'Verifying...';

    try {
        const res = await fetch("/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp }),
        });
        const data = await res.json();
        if (data.ok) {
            showMessage("OTP verified!", 'success');
            // Hide all buttons and inputs after success
            document.getElementById('email').disabled = true;
            otpSection.style.display = 'none';
            verifyBtn.style.display = 'none';
        } else {
            showMessage("Error: " + data.error, 'error');
        }
    } catch {
        showMessage("Cannot connect to server. Please try again.", 'error');
    } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = 'Verify OTP';
    }
}

function showMessage(msg, type) {
    messageEl.textContent = msg;
    messageEl.className = `message-box ${type}`;
}
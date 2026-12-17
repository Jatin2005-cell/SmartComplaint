
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

async function testAuth() {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: "YOUR_TEST_USER_EMAIL",
        password: "YOUR_TEST_USER_PASSWORD",
    });

    if (error) {
        console.error("Login failed:", error.message);
        return;
    }

    console.log("Login successful!");
    console.log("User ID:", data.user.id);
    console.log("Access token:", data.session.access_token);

    const response = await fetch("http://localhost:5000/api/health/protected", {
        headers: {
            Authorization: `Bearer ${data.session.access_token}`,
        },
    });

    console.log("Protected API status:", response.status);
    console.log("Protected API response:", await response.json());
}

testAuth();

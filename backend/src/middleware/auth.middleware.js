const { createClient } = require("@supabase/supabase-js");
const supabase = require("../config/supabase");

const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Valid Authorization Bearer token is required",
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access token is missing",
            });
        }

        // Verify the access token with Supabase Auth
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired access token",
            });
        }

        // Create a Supabase client scoped to the authenticated user.
        // RLS policies will evaluate this user's JWT.
        const userSupabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_ANON_KEY,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                    detectSessionInUrl: false,
                },
            }
        );

        // Fetch the application profile using the user's token
        const {
            data: profile,
            error: profileError,
        } = await userSupabase
            .from("profiles")
            .select("id, name, role, department_id")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            console.error("Profile fetch failed:", {
                code: profileError.code,
                message: profileError.message,
                details: profileError.details,
                hint: profileError.hint,
                userId: user.id,
            });

            return res.status(500).json({
                success: false,
                message: "Failed to fetch user profile",
            });
        }

        if (!profile) {
            console.error(
                "No visible profile found for authenticated user:",
                user.id
            );

            return res.status(403).json({
                success: false,
                message: "User profile not found",
            });
        }

        // Make the authenticated user, profile, and scoped client
        // available to downstream controllers.
        req.user = {
            ...user,
            profile,
        };

        req.supabase = userSupabase;

        return next();
    } catch (error) {
        console.error("Authentication middleware error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

module.exports = authenticateUser;
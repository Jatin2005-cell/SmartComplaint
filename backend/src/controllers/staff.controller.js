
const getStaffComplaints = async (req, res) => {
    try {
        const role = req.user?.profile?.role;

        if (!["STAFF", "ADMIN", "AUTHORITY"].includes(role)) {
            return res.status(403).json({
                success: false,
                message: "Staff access required",
            });
        }

        const departmentId = req.user.profile.department_id;

        let query = req.supabase
            .from("complaints")
            .select("*")
            .order("priority_score", { ascending: false })
            .order("created_at", { ascending: true });

        // Staff sees their department's complaints.
        // Admin and Authority can see all complaints.
        if (role === "STAFF") {
            if (!departmentId) {
                return res.status(403).json({
                    success: false,
                    message: "No department assigned to this staff profile",
                });
            }

            query = query.eq("assigned_department_id", departmentId);
        }

        const { data, error } = await query;

        if (error) {
            console.error("Staff complaints error:", error.message);

            return res.status(400).json({
                success: false,
                message: "Failed to fetch complaints",
            });
        }

        return res.status(200).json({
            success: true,
            count: data.length,
            complaints: data,
        });
    } catch (error) {
        console.error("Staff controller error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

const assignComplaint = async (req, res) => {
    try {
        const role = req.user?.profile?.role;

        if (!["STAFF", "ADMIN", "AUTHORITY"].includes(role)) {
            return res.status(403).json({
                success: false,
                message: "Staff access required",
            });
        }

        const complaintId = Number(req.params.id);
        const { staffId } = req.body;

        if (!Number.isSafeInteger(complaintId) || complaintId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID",
            });
        }

        if (typeof staffId !== "string" || !staffId.trim()) {
            return res.status(400).json({
                success: false,
                message: "A valid staff ID is required",
            });
        }

        // Verify target user's profile
        const { data: staff, error: staffError } = await req.supabase
            .from("profiles")
            .select("id, role, department_id")
            .eq("id", staffId)
            .maybeSingle();

        if (staffError || !staff || !["STAFF", "ADMIN", "AUTHORITY"].includes(staff.role)) {
            return res.status(400).json({
                success: false,
                message: "Valid staff profile not found",
            });
        }

        // Staff can assign only within their own department
        if (
            role === "STAFF" &&
            staff.department_id !== req.user.profile.department_id
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only assign staff within your department",
            });
        }

        const { data: complaint, error: complaintError } = await req.supabase
            .from("complaints")
            .select("id, assigned_department_id")
            .eq("id", complaintId)
            .maybeSingle();

        if (complaintError || !complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found or not accessible",
            });
        }

        if (
            role === "STAFF" &&
            complaint.assigned_department_id !== req.user.profile.department_id
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot assign complaints outside your department",
            });
        }

        const { data: assignment, error: assignmentError } =
            await req.supabase
                .from("assignments")
                .insert({
                    complaint_id: complaintId,
                    staff_id: staffId,
                    assigned_by: req.user.id,
                })
                .select()
                .single();

        if (assignmentError) {
            console.error("Assignment error:", assignmentError.message);

            return res.status(400).json({
                success: false,
                message: "Failed to assign complaint",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Complaint assigned successfully",
            assignment,
        });
    } catch (error) {
        console.error("Assign complaint error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    getStaffComplaints,
    assignComplaint,
};

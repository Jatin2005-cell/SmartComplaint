
const aiClient = require("../config/ai");
const departmentMapping = require("../config/departmentMapping");

// 1. Create complaint with AI classification


const createComplaint = async (req, res) => {
    try {
        const { title, description } = req.body;

        // 1. Validate input
        if (
            typeof title !== "string" ||
            title.trim().length < 5 ||
            title.trim().length > 200
        ) {
            return res.status(400).json({
                success: false,
                message: "Title must contain 5 to 200 characters",
            });
        }

        if (
            typeof description !== "string" ||
            description.trim().length < 10 ||
            description.trim().length > 5000
        ) {
            return res.status(400).json({
                success: false,
                message: "Description must contain 10 to 5000 characters",
            });
        }

        // 2. AI classification
        let aiResult;

        try {
            const response = await aiClient.post("/classify", {
                title: title.trim(),
                description: description.trim(),
            });

            aiResult = response.data;
        } catch (error) {
            console.error("AI classification error:", error.message);

            return res.status(503).json({
                success: false,
                message: "AI classification service is unavailable",
            });
        }

        // 3. Find department
        const departmentName = departmentMapping[aiResult.category];
        let departmentId = null;

        if (departmentName) {
            const { data: department, error: departmentError } =
                await req.supabase
                    .from("departments")
                    .select("id")
                    .eq("name", departmentName)
                    .maybeSingle();

            if (departmentError) {
                console.error("Department lookup error:", departmentError.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to determine complaint department",
                });
            }

            if (department) {
                departmentId = department.id;
            }
        }

        // 4. Create complaint
        const { data: complaint, error: complaintError } =
            await req.supabase
                .from("complaints")
                .insert({
                    user_id: req.user.id,
                    title: title.trim(),
                    description: description.trim(),
                    category: aiResult.category,
                    severity: aiResult.severity,
                    priority_score: aiResult.priority_score,
                    assigned_department_id: departmentId,
                    status: "AI_CLASSIFIED",
                })
                .select()
                .single();

        if (complaintError) {
            console.error("Complaint creation error:", complaintError.message);

            return res.status(400).json({
                success: false,
                message: "Failed to create complaint",
            });
        }

        // 5. Save issue in complaint_issues
        const { data: issue, error: issueError } = await req.supabase
            .from("complaint_issues")
            .insert({
                complaint_id: complaint.id,
                category: aiResult.category,
                issue_type: aiResult.issue_type || title.trim(),
                location: aiResult.location || null,
                severity: aiResult.severity,
            })
            .select()
            .single();

        if (issueError) {
            console.error("Issue creation error:", issueError.message);

            return res.status(500).json({
                success: false,
                message: "Complaint created, but issue details could not be saved",
                data: { complaint },
            });
        }

        // 6. Save status history
        const { error: historyError } = await req.supabase
            .from("complaint_status_history")
            .insert({
                complaint_id: complaint.id,
                status: "AI_CLASSIFIED",
                changed_by: req.user.id,
                comment: `AI classified as ${aiResult.category}, severity ${aiResult.severity}. Department: ${
                    departmentName || "Not mapped"
                }`,
            });

        if (historyError) {
            console.error("History creation error:", historyError.message);
        }

        // 7. Return complete response
        return res.status(201).json({
            success: true,
            message: "Complaint created and classified successfully",
            data: {
                complaint,
                issue,
                classification: aiResult,
                department: departmentName || null,
            },
        });
    } catch (error) {
        console.error("Create complaint error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};




// 2. Get complaints submitted by the logged-in user
const getMyComplaints = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("complaints")
            .select("*")
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Fetch complaints error:", error.message);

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
        console.error("Get complaints error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// 3. Get one complaint and its status history

const getComplaintById = async (req, res) => {
    try {
        const complaintId = Number(req.params.id);
        const role = req.user?.profile?.role;
        const departmentId = req.user?.profile?.department_id;

        if (!Number.isSafeInteger(complaintId) || complaintId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID",
            });
        }

        let query = req.supabase
            .from("complaints")
            .select("*")
            .eq("id", complaintId);

        if (role === "STUDENT") {
            query = query.eq("user_id", req.user.id);
        } else if (role === "STAFF") {
            if (!departmentId) {
                return res.status(403).json({
                    success: false,
                    message: "No department assigned to this staff profile",
                });
            }

            query = query.eq("assigned_department_id", departmentId);
        } else if (!["ADMIN", "AUTHORITY"].includes(role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this complaint",
            });
        }

        const { data: complaint, error: complaintError } =
            await query.maybeSingle();

        if (complaintError) {
            console.error("Fetch complaint error:", complaintError.message);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch complaint",
            });
        }

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found or not accessible",
            });
        }

        const { data: history, error: historyError } =
            await req.supabase
                .from("complaint_status_history")
                .select("*")
                .eq("complaint_id", complaintId)
                .order("created_at", { ascending: true });

        if (historyError) {
            console.error("Fetch history error:", historyError.message);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch complaint history",
            });
        }

        return res.status(200).json({
            success: true,
            complaint,
            history,
        });
    } catch (error) {
        console.error("Get complaint details error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};



// 4. Update complaint status (Staff/Admin/Authority only)
const updateComplaintStatus = async (req, res) => {
    try {
        const role = req.user?.profile?.role;

        if (!["STAFF", "ADMIN", "AUTHORITY"].includes(role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update complaint status",
            });
        }

        const complaintId = Number(req.params.id);
        const { status, comment } = req.body;

        const allowedStatuses = [
            "OPEN",
            "AI_CLASSIFIED",
            "QUEUED",
            "ASSIGNED",
            "IN_PROGRESS",
            "RESOLVED",
            "REJECTED",
            "ESCALATED",
        ];

        if (!Number.isSafeInteger(complaintId) || complaintId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID",
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint status",
            });
        }

        if (
            comment !== undefined &&
            (typeof comment !== "string" || comment.length > 1000)
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment must be a string of at most 1000 characters",
            });
        }

        const { data: complaint, error: updateError } =
            await req.supabase
                .from("complaints")
                .update({
                    status,
                    resolved_at:
                        status === "RESOLVED"
                            ? new Date().toISOString()
                            : null,
                })
                .eq("id", complaintId)
                .select("id, title, status, resolved_at, updated_at")
                .maybeSingle();

        if (updateError) {
            console.error("Status update error:", updateError.message);

            return res.status(500).json({
                success: false,
                message: "Failed to update complaint status",
            });
        }

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found or update not permitted",
            });
        }

        const { error: historyError } = await req.supabase
            .from("complaint_status_history")
            .insert({
                complaint_id: complaint.id,
                status,
                changed_by: req.user.id,
                comment: comment?.trim() || `Status changed to ${status}`,
            });

        if (historyError) {
            console.error("Status history error:", historyError.message);

            return res.status(500).json({
                success: false,
                message: "Status updated, but history recording failed",
                complaint,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Complaint status updated successfully",
            complaint,
        });
    } catch (error) {
        console.error("Update status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Export all controller functions
module.exports = {
    createComplaint,
    getMyComplaints,
    getComplaintById,
    updateComplaintStatus,
};

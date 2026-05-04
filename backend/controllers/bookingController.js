const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");
const { sendBookingCreatedEmail } = require("../utils/emailService");

// Dynamically determine if staff role matches the requested service
const doesStaffHandleService = (staffRole, requestedService) => {
    if (!staffRole || !requestedService) return false;
    
    const role = String(staffRole || "").toLowerCase().trim();
    const service = String(requestedService || "").toLowerCase().trim();
    
    // Supervisor/Manager can handle all services
    if (role.includes("supervisor") || role.includes("manager")) {
        return true;
    }
    
    // Check if staff role matches the service name or contains key words
    // Examples: "Lawn Care" role handles "Lawn Care" service
    // "Garden Designer" might handle multiple services
    // "Seasonal Care Specialist" handles "Seasonal Care"
    
    // Direct match or substring match
    return service.includes(role.toLowerCase()) || role.includes(service);
};

// Auto-assign staff based on service dynamically
const assignStaffToBooking = async (db, bookingData) => {
    const service = String(bookingData.service || "").trim();

    if (!service) return null;

    // Get all active, available staff
    const allStaff = await db.collection("staff").find({
        status: "Active",
        isActive: true,
        $or: [
            { assignedTask: "" },
            { assignedTask: { $exists: false } }
        ]
    }).toArray();

    // First, try to find specialist staff whose role matches the service
    const matchingStaff = allStaff.find(staff => {
        return doesStaffHandleService(staff.staffRole, service) && 
               !staff.staffRole.toLowerCase().includes("supervisor");
    });

    if (matchingStaff) {
        return matchingStaff;
    }

    // If no specialist found, try to find a supervisor as fallback
    const supervisor = allStaff.find(s => 
        s.staffRole && s.staffRole.toLowerCase().includes("supervisor")
    );
    
    return supervisor || null;
};

const normalizeBookingPayload = (payload = {}) => ({
    bookingId: String(payload.bookingId || `BK${Date.now()}`),
    service: String(payload.service || payload.packageName || "").trim(),
    packageName: String(payload.packageName || payload.service || "").trim(),
    username: String(payload.username || payload.user || "").trim(),
    customerName: String(payload.customerName || payload.username || payload.user || "").trim(),
    email: String(payload.email || "").trim(),
    amount: Number(payload.amount || 0),
    itemsCount: Number(payload.itemsCount || 1),
    status: String(payload.status || "Pending").trim(),
    paymentStatus: String(payload.paymentStatus || "Unpaid").trim(),
    date: String(payload.date || new Date().toLocaleDateString("en-IN")).trim(),
    notes: String(payload.notes || "").trim(),
    updatedAt: new Date(),
});

exports.getBookings = async (req, res, next) => {
    try {
        const db = getDB();
        const query = {};

        if (req.query.username) {
            query.username = String(req.query.username).trim();
        }
        if (req.query.status) {
            query.status = String(req.query.status).trim();
        }

        const bookings = await db
            .collection("bookings")
            .find(query)
            .sort({ createdAt: -1 })
            .toArray();

        // Enhance bookings with both staff and customer details
        const enhancedBookings = await Promise.all(
            bookings.map(async (booking) => {
                let enhanced = { ...booking };

                // Get assigned staff details for user to see
                if (booking.assignedStaffId) {
                    try {
                        const staff = await db.collection("staff").findOne(
                            { _id: booking.assignedStaffId },
                            { projection: { password: 0 } }
                        );
                        if (staff) {
                            enhanced.assignedStaffDetails = {
                                id: staff._id,
                                name: staff.name || staff.fullName,
                                username: staff.username,
                                phone: staff.phoneNumber,
                                email: staff.email,
                                image: staff.image,
                                role: staff.staffRole,
                                status: staff.status,
                                city: staff.city
                            };
                        }
                    } catch (err) {
                        console.error("Error fetching staff details:", err);
                    }
                }

                // Get customer/user details for staff to see
                try {
                    const user = await db.collection("users").findOne(
                        { username: booking.username },
                        { projection: { password: 0 } }
                    );
                    if (user) {
                        enhanced.customerDetails = {
                            id: user._id,
                            name: user.name || user.fullName || booking.customerName,
                            username: user.username,
                            phone: user.phoneNumber || user.phone,
                            email: user.email,
                            image: user.image,
                            address: user.address,
                            city: user.city
                        };
                    } else {
                        // If no user found, use booking info
                        enhanced.customerDetails = {
                            name: booking.customerName,
                            username: booking.username,
                            email: booking.email,
                            phone: ""
                        };
                    }
                } catch (err) {
                    console.error("Error fetching customer details:", err);
                }

                return enhanced;
            })
        );

        res.json({ success: true, data: enhancedBookings });
    } catch (error) {
        next(error);
    }
};

exports.getBookingById = async (req, res, next) => {
    try {
        const db = getDB();
        const booking = await db.collection("bookings").findOne({
            _id: new ObjectId(req.params.id),
        });
        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // Enhance booking with both staff and customer details
        let enhancedBooking = { ...booking };

        // Get assigned staff details for user to see
        if (booking.assignedStaffId) {
            try {
                const staff = await db.collection("staff").findOne(
                    { _id: booking.assignedStaffId },
                    { projection: { password: 0 } }
                );
                if (staff) {
                    enhancedBooking.assignedStaffDetails = {
                        id: staff._id,
                        name: staff.name || staff.fullName,
                        username: staff.username,
                        phone: staff.phoneNumber,
                        email: staff.email,
                        image: staff.image,
                        role: staff.staffRole,
                        status: staff.status,
                        city: staff.city
                    };
                }
            } catch (err) {
                console.error("Error fetching staff details:", err);
            }
        }

        // Get customer/user details for staff to see
        try {
            const user = await db.collection("users").findOne(
                { username: booking.username },
                { projection: { password: 0 } }
            );
            if (user) {
                enhancedBooking.customerDetails = {
                    id: user._id,
                    name: user.name || user.fullName || booking.customerName,
                    username: user.username,
                    phone: user.phoneNumber || user.phone,
                    email: user.email,
                    image: user.image,
                    address: user.address,
                    city: user.city
                };
            } else {
                // If no user found, use booking info
                enhancedBooking.customerDetails = {
                    name: booking.customerName,
                    username: booking.username,
                    email: booking.email,
                    phone: ""
                };
            }
        } catch (err) {
            console.error("Error fetching customer details:", err);
        }

        res.json({ success: true, data: enhancedBooking });
    } catch (error) {
        next(error);
    }
};

exports.createBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const booking = normalizeBookingPayload(req.body);

        if (!booking.service || !booking.username || !booking.amount) {
            return res.status(400).json({
                success: false,
                message: "service, username and amount are required",
            });
        }

        // Set status to "Pending" - waiting for admin confirmation
        booking.status = "Pending";
        booking.createdAt = new Date();

        // Insert booking - no staff assignment yet
        const result = await db.collection("bookings").insertOne(booking);
        const bookingId = result.insertedId;

        // Send notification to admin that new booking needs confirmation
        await db.collection("notifications").insertOne({
            username: "admin",
            message: `New booking ${booking.bookingId} created by ${booking.customerName} for ${booking.service}. Please confirm this booking.`,
            bookingId: booking.bookingId,
            type: "booking_confirmation_needed",
            isRead: false,
            createdAt: new Date()
        });

        // Send notification to user that booking is pending admin confirmation
        await db.collection("notifications").insertOne({
            username: booking.username,
            message: `Your booking ${booking.bookingId} for ${booking.service} has been created. Waiting for admin confirmation.`,
            bookingId: booking.bookingId,
            type: "booking_confirmation_pending",
            isRead: false,
            createdAt: new Date()
        });

        // Send booking creation email to user
        let recipientEmail = String(booking.email || "").trim();
        if (!recipientEmail && booking.username) {
            const user = await db.collection("users").findOne(
                { username: booking.username },
                { projection: { email: 1, name: 1 } }
            );
            recipientEmail = String(user?.email || "").trim();
        }

        if (recipientEmail) {
            await sendBookingCreatedEmail({
                email: recipientEmail,
                name: booking.customerName || booking.username,
                bookingId: booking.bookingId,
                service: booking.service || booking.packageName,
                date: booking.date,
                amount: booking.amount,
                status: booking.status,
            });
        }

        res.status(201).json({
            success: true,
            message: "Booking created. Waiting for admin confirmation.",
            insertedId: bookingId,
            bookingId: booking.bookingId,
            status: "Pending"
        });
    } catch (error) {
        next(error);
    }
};

exports.updateBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const updatePayload = {
            ...req.body,
            updatedAt: new Date(),
        };

        console.log(`[UpdateBooking] Updating booking ${req.params.id}`);
        console.log(`[UpdateBooking] New status: ${updatePayload.status}`);

        // Get current booking
        const currentBooking = await db.collection("bookings").findOne({
            _id: new ObjectId(req.params.id),
        });

        if (!currentBooking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        console.log(`[UpdateBooking] Current status: ${currentBooking.status}, Already assigned: ${!!currentBooking.assignedStaffId}`);

        const result = await db.collection("bookings").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updatePayload }
        );

        if (!result.matchedCount) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // If admin confirms booking (status changed to "Confirmed" or "Approved"), assign staff automatically
        if ((updatePayload.status === "Confirmed" || updatePayload.status === "Approved") && 
            currentBooking.status === "Pending" && 
            !currentBooking.assignedStaffId) {
            
            console.log(`[UpdateBooking] Triggering automatic staff assignment for booking ${currentBooking.bookingId}`);
            
            // Try to assign staff
            const assignedStaff = await assignStaffToBooking(db, currentBooking);

            if (assignedStaff) {
                console.log(`[UpdateBooking] Successfully assigned ${assignedStaff.username} to booking`);
                
                // Update booking with assigned staff
                await db.collection("bookings").updateOne(
                    { _id: new ObjectId(req.params.id) },
                    {
                        $set: {
                            assignedStaff: assignedStaff.username,
                            assignedStaffId: assignedStaff._id,
                            updatedAt: new Date()
                        }
                    }
                );

                // Update staff status to Busy
                await db.collection("staff").updateOne(
                    { _id: assignedStaff._id },
                    {
                        $set: {
                            assignedTask: currentBooking.bookingId,
                            status: "Busy",
                            updatedAt: new Date()
                        }
                    }
                );

                // Send notification to user
                await db.collection("notifications").insertOne({
                    username: currentBooking.username,
                    message: `Your booking ${currentBooking.bookingId} has been confirmed! Staff ${assignedStaff.name} has been assigned for ${currentBooking.service}.`,
                    bookingId: currentBooking.bookingId,
                    type: "booking_confirmed",
                    isRead: false,
                    createdAt: new Date()
                });

                // Send notification to staff
                await db.collection("notifications").insertOne({
                    username: assignedStaff.username,
                    message: `You have been assigned to booking ${currentBooking.bookingId} for ${currentBooking.service}. Customer: ${currentBooking.customerName}.`,
                    bookingId: currentBooking.bookingId,
                    type: "staff_assignment",
                    isRead: false,
                    createdAt: new Date()
                });
            } else {
                console.log(`[UpdateBooking] No available staff found for ${currentBooking.service}`);
                
                // No available staff found - send notification
                await db.collection("notifications").insertOne({
                    username: "admin",
                    message: `Booking ${currentBooking.bookingId} confirmed but no available staff found for ${currentBooking.service}. Please assign manually.`,
                    bookingId: currentBooking.bookingId,
                    type: "no_staff_available",
                    isRead: false,
                    createdAt: new Date()
                });
            }
        } else {
            console.log(`[UpdateBooking] Assignment conditions not met:
                Status=${updatePayload.status}, 
                IsConfirmed=${updatePayload.status === "Confirmed" || updatePayload.status === "Approved"}, 
                WasPending=${currentBooking.status === "Pending"}, 
                NotAlreadyAssigned=${!currentBooking.assignedStaffId}`);
        }

        // If booking is completed or cancelled, free up the assigned staff
        if ((updatePayload.status === "Completed" || updatePayload.status === "Cancelled") && currentBooking.assignedStaffId) {
            await db.collection("staff").updateOne(
                { _id: currentBooking.assignedStaffId },
                {
                    $set: {
                        assignedTask: "",
                        status: "Active",
                        updatedAt: new Date()
                    }
                }
            );

            // Send notification to staff that they're free
            const staff = await db.collection("staff").findOne({ _id: currentBooking.assignedStaffId });
            if (staff) {
                await db.collection("notifications").insertOne({
                    username: staff.username,
                    message: `Booking ${currentBooking.bookingId} has been ${updatePayload.status.toLowerCase()}. You are now available for new bookings.`,
                    bookingId: currentBooking.bookingId,
                    isRead: false,
                    createdAt: new Date()
                });
            }
        }

        res.json({ success: true, message: "Booking updated" });
    } catch (error) {
        console.error("[UpdateBooking] Error:", error);
        next(error);
    }
};

// GET STAFF ASSIGNED BOOKINGS - For staff to see their assigned bookings with customer details
exports.getStaffAssignedBookings = async (req, res, next) => {
    try {
        const db = getDB();
        const staffUsername = req.query.staffUsername || req.params.staffUsername;

        if (!staffUsername) {
            return res.status(400).json({ 
                success: false, 
                message: "Staff username is required" 
            });
        }

        const normalizedUsername = String(staffUsername).trim();

        // Find staff to get their ID and assigned task, case-insensitive
        const staff = await db.collection("staff").findOne({
            username: { $regex: `^${normalizedUsername}$`, $options: "i" }
        });

        if (!staff) {
            return res.status(404).json({ 
                success: false, 
                message: "Staff not found" 
            });
        }

        // Find all bookings assigned to this staff, fallback to assignedStaff name if id missing
        const bookings = await db
            .collection("bookings")
            .find({
                $or: [
                    { assignedStaffId: staff._id },
                    { assignedStaff: { $regex: `^${normalizedUsername}$`, $options: "i" } }
                ]
            })
            .sort({ createdAt: -1 })
            .toArray();

        // Enhance with customer details
        const enhancedBookings = await Promise.all(
            bookings.map(async (booking) => {
                let enhanced = { ...booking };
                try {
                    const user = await db.collection("users").findOne(
                        { username: booking.username },
                        { projection: { password: 0 } }
                    );
                    if (user) {
                        enhanced.customerDetails = {
                            id: user._id,
                            name: user.name || user.fullName || booking.customerName,
                            username: user.username,
                            phone: user.phoneNumber || user.phone,
                            email: user.email,
                            image: user.image,
                            address: user.address,
                            city: user.city
                        };
                    } else {
                        enhanced.customerDetails = {
                            name: booking.customerName,
                            username: booking.username,
                            email: booking.email,
                            phone: ""
                        };
                    }
                } catch (err) {
                    console.error("Error fetching customer details:", err);
                }
                return enhanced;
            })
        );

        res.json({ 
            success: true, 
            data: enhancedBookings,
            staffDetails: {
                name: staff.name || staff.fullName,
                username: staff.username,
                role: staff.staffRole,
                status: staff.status
            }
        });
    } catch (error) {
        next(error);
    }
};

// GET USER BOOKINGS - For user to see their bookings with assigned staff details
exports.getUserBookings = async (req, res, next) => {
    try {
        const db = getDB();
        const userUsername = req.query.username || req.params.username;

        if (!userUsername) {
            return res.status(400).json({ 
                success: false, 
                message: "Username is required" 
            });
        }

        // Find all bookings for this user
        const bookings = await db
            .collection("bookings")
            .find({ username: String(userUsername).trim() })
            .sort({ createdAt: -1 })
            .toArray();

        // Enhance with staff details if assigned
        const enhancedBookings = await Promise.all(
            bookings.map(async (booking) => {
                let enhanced = { ...booking };

                // Get assigned staff details
                if (booking.assignedStaffId) {
                    try {
                        const staff = await db.collection("staff").findOne(
                            { _id: booking.assignedStaffId },
                            { projection: { password: 0 } }
                        );
                        if (staff) {
                            enhanced.assignedStaffDetails = {
                                id: staff._id,
                                name: staff.name || staff.fullName,
                                username: staff.username,
                                phone: staff.phoneNumber,
                                email: staff.email,
                                image: staff.image,
                                role: staff.staffRole,
                                status: staff.status,
                                city: staff.city
                            };
                        }
                    } catch (err) {
                        console.error("Error fetching staff details:", err);
                    }
                }

                return enhanced;
            })
        );

        res.json({ 
            success: true, 
            data: enhancedBookings 
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("bookings").deleteOne({
            _id: new ObjectId(req.params.id),
        });

        if (!result.deletedCount) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        res.json({ success: true, message: "Booking deleted" });
    } catch (error) {
        next(error);
    }
};

// DIAGNOSTIC ENDPOINT - Check staff and booking statuses
exports.getDiagnostics = async (req, res, next) => {
    try {
        const db = getDB();
        
        // Get all staff with their status
        const staff = await db.collection("staff").find({}).project({ password: 0 }).toArray();
        
        // Get all pending bookings
        const pendingBookings = await db.collection("bookings").find({ status: "Pending" }).toArray();
        
        // Get all confirmed bookings
        const confirmedBookings = await db.collection("bookings").find({ 
            $or: [{ status: "Confirmed" }, { status: "Approved" }] 
        }).toArray();

        // Get all assigned bookings
        const assignedBookings = await db.collection("bookings").find({ assignedStaffId: { $exists: true } }).toArray();

        res.json({ 
            success: true,
            diagnostics: {
                totalStaff: staff.length,
                activeStaff: staff.filter(s => s.status === "Active").length,
                busyStaff: staff.filter(s => s.status === "Busy").length,
                staffList: staff.map(s => ({
                    username: s.username,
                    name: s.name || s.fullName,
                    staffRole: s.staffRole,
                    status: s.status,
                    assignedTask: s.assignedTask || "none"
                })),
                pendingBookingsCount: pendingBookings.length,
                confirmedBookingsCount: confirmedBookings.length,
                assignedBookingsCount: assignedBookings.length,
                pendingBookings: pendingBookings.map(b => ({
                    bookingId: b.bookingId,
                    service: b.service,
                    customerName: b.customerName,
                    status: b.status,
                    assignedStaffId: b.assignedStaffId || "not assigned"
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};

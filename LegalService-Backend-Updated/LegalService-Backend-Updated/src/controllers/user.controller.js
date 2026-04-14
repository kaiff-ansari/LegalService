import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { createLog } from "./log.controller.js";


const createUser = async (req, res) => {
    try {
        const { username, email, password, role, phone, address, pincode } = req.body;

        if (!username || !email || !password || !role) {
            return res.status(400).json({
                message: "Username, email, password and role are required"
            });
        }

        const contactRequiredRoles = ["intern", "associate", "student"];
        if (contactRequiredRoles.includes(role) && (!phone || !address || !pincode)) {
            return res.status(400).json({
                message: "Phone, address and pincode are required for intern, associate, and student accounts"
            });
        }

        const adminAllowedRoles = ["client", "intern", "associate", "student"];


        const superAdminAllowedRoles = ["admin", "techadmin", ...adminAllowedRoles];


        if (req.user.role === "admin" && !adminAllowedRoles.includes(role)) {
            return res.status(403).json({
                message: `Admin can only create: ${adminAllowedRoles.join(", ")}`
            });
        }

        if (req.user.role === "superadmin" && !superAdminAllowedRoles.includes(role)) {
            return res.status(403).json({
                message: `Superadmin can only create: ${superAdminAllowedRoles.join(", ")}`
            });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "User already exists with this email"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new userModel({
            username,
            email,
            password: hashedPassword,
            role,
            phone,
            address,
            pincode
        });

        await user.save();

        await createLog({
            user: req.user,
            action: "CREATE_USER",
            description: `Created ${role} account for ${email}`,
            ip: req.ip,
        });

        res.status(201).json({
            message: `${role} account created successfully`,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getAllUsers = async (req, res) => {
    try {
        const { role } = req.query; // e.g. ?role=intern

        const filter = role ? { role } : {};

        const users = await userModel
            .find(filter)
            .select("-password");

        res.status(200).json({
            message: "Users fetched successfully",
            total: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const getUserById = async (req, res) => {
    try {
        const user = await userModel
            .findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "User fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


const deleteUser = async (req, res) => {
    try {
        const user = await userModel.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }


        if (
            req.user.role === "admin" &&
            ["admin", "superadmin", "techadmin"].includes(user.role)
        ) {
            return res.status(403).json({
                message: "You do not have permission to delete this account"
            });
        }

        await userModel.findByIdAndDelete(req.params.id);


        await createLog({
            user: req.user,
            action: "CREATE_USER",
            description: `Created ${role} account for ${email}`,
            ip: req.ip,
        });

        res.status(200).json({ message: "User deleted successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export default { createUser, getAllUsers, getUserById, deleteUser };
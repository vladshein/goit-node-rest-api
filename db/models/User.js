import { DataTypes } from "sequelize";
import sequelize from "../sequelize.js";
import { emailRegExp } from "../../constants/authConstants.js";

const User = sequelize.define("user", {
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
            args: true,
            msg: "Email in use",
        },
        validate: {
            is: emailRegExp,
        },
    },
    subscription: {
        type: DataTypes.ENUM,
        values: ["starter", "pro", "business"],
        defaultValue: "starter",
    },
    token: {
        type: DataTypes.STRING,
        defaultValue: null,
        allowNull: true,
    },

    avatarURL: {
        type: DataTypes.STRING,
        defaultValue: null,
        allowNull: true,
    },

    verify: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
});

// User.sync({ alter: true });

export default User;

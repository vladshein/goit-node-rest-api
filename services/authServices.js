import User from "../db/models/User.js";
import bcrypt from "bcrypt";
import HttpError from "../helpers/HttpError.js";
import gravatar from "gravatar";
import * as fs from "node:fs/promises";
import path from "node:path";

import { createToken, verifyToken } from "../helpers/jwt.js";
import sendEmail from "../helpers/sendEmail.js";
import { verify } from "node:crypto";

const { PUBLIC_URL } = process.env;
const avatarsPath = path.resolve("public", "avatars");

export const findUser = async (where) => {
    return User.findOne({ where });
};

export const registerUser = async (payload) => {
    const avatarURL = gravatar.url(payload.email);
    const hashPassword = await bcrypt.hash(payload.password, 10);
    const user = await User.create({ ...payload, password: hashPassword, avatarURL });

    const verificationToken = createToken({ email: user.email });

    const verifyEmail = {
        to: payload.email,
        subject: "Verify email",
        html: `<a href="${PUBLIC_URL}/api/auth/verify/${verificationToken}" target="_blank">Click to verify</a>`,
    };

    await sendEmail(verifyEmail);
    return user;
};

export const verifyUser = async (verificationToken) => {
    const { data, error } = verifyToken(verificationToken);
    if (error) {
        throw HttpError(401, error.message);
    }
    const user = await findUser({ email: data.email });
    if (user.verify) throw HttpError(401, "Email was already verified");
    await user.update({ verify: true });
};

export const resendVerifyUser = async ({ email }) => {
    const user = await findUser({ email });
    if (!user) throw HttpError(401, "Email not found");
    if (user.verify) throw HttpError(401, "Email was already verified");

    const verificationToken = createToken({ email });

    const verifyEmail = {
        to: email,
        subject: "Verify email",
        html: `<a href="${PUBLIC_URL}/api/auth/verify/${verificationToken}" target="_blank">Click to verify</a>`,
    };

    await sendEmail(verifyEmail);
    return user;
};

export const loginUser = async ({ password, email }) => {
    const user = await findUser({ email });
    if (!user) {
        throw HttpError(401, "Email or password invalid");
    }

    if (!user.verify) {
        throw HttpError(401, "Email not verified");
    }
    const passwordCompare = bcrypt.compare(password, user.password);
    if (!passwordCompare) {
        throw HttpError(401, "Email or password invalid");
    }

    const payload = {
        id: user.id,
    };

    const token = createToken(payload);
    console.log(token);

    await user.update({ token });
    return {
        token,
        email: user.email,
    };
};

export const refreshUser = async (user) => {
    const token = createToken({ id: user.id });

    await user.update({ token });
    return {
        token,
        email: user.email,
    };
};

export const logoutUser = async (user) => {
    await user.update({ token: null });
    return true;
};

export const updateAvatar = async (user, file) => {
    let avatar = null;
    const newFile = path.join(avatarsPath, file.filename);
    await fs.rename(file.path, newFile);
    avatar = path.join("avatars", file.filename);

    await user.update({ avatarURL: avatar });

    return { avatarURL: avatar };
};

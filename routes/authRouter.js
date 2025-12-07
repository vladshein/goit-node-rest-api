import express from "express";
import validateBody from "../helpers/validateBody.js";
import upload from "../middlewares/upload.js";

import { registerSchema, loginSchema, emailSchema } from "../schemas/authSchemas.js";
import {
    registerController,
    loginController,
    getCurrentController,
    logoutController,
    updateAvatarController,
    verifyController,
    resendVerifyController,
} from "../controllers/authControllers.js";
import authenticate from "../middlewares/authenticate.js";

const authRouter = express.Router();

authRouter.post("/register", validateBody(registerSchema), registerController);
authRouter.post("/login", validateBody(loginSchema), loginController);
authRouter.post("/logout", authenticate, logoutController);
authRouter.get("/current", authenticate, getCurrentController);
authRouter.patch("/avatars", authenticate, upload.single("avatar"), updateAvatarController);

authRouter.get("/verify/:verificationToken", verifyController);
authRouter.post("/verify", validateBody(emailSchema), resendVerifyController);

export default authRouter;

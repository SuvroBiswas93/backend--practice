import type { Request, Response } from 'express';
import { authService } from './auth.service';


const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;
        const user = await authService.register(name, email, password);
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to register user' });
    }
}

const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.login(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to login user' });
    }
}

const logout = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.logout(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to logout user' });
    }
}

const refresh = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.refresh(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to refresh user' });
    }
}
const verifyEmail = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.verifyEmail(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to verify email' });
    }
}

const forgotPassword = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.forgotPassword(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to forgot password' });
    }
}

const resetPassword = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.resetPassword(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to reset password' });
    }
}

const changePassword = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.changePassword(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to change password' });
    }
}

const me = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.me(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to get me' });
    }
}

const google = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.google(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to google' });
    }
}
const googleCallback = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await authService.googleCallback(email, password);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to google callback' });
    }
}



export const authController = {
    register,
    login,
    logout,
    refresh,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
    me,
    google,
    googleCallback,
}

export default authController;

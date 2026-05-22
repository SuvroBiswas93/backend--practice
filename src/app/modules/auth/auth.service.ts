


const register = async (name: string, email: string, password: string) => {
    return { name, email };
};

const login = async (email: string, password: string) => {
    return { email };
};

const logout = async (email: string, password: string) => {
    return { email };
};

const refresh = async (email: string, password: string) => {
    return { email };
};

const verifyEmail = async (email: string, password: string) => {
    return { email };
};

const forgotPassword = async (email: string, password: string) => {
    return { email };
};

const resetPassword = async (email: string, password: string) => {
    return { email };
};

const changePassword = async (email: string, password: string) => {
    return { email };
};

const me = async (email: string, password: string) => {
    return { email };
};

const google = async (email: string, password: string) => {
    return { email };
};

const googleCallback = async (email: string, password: string) => {
    return { email };
};

export const authService = {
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
};

export default authService;

import z from 'zod';

const authValidation = {
    login: z.object({
        email: z.email(),
        password: z.string().min(6),
    }),
    register: z.object({
        email: z.email(),
        password: z.string().min(6),
    }),
};

export default authValidation;
export type ILogin = z.infer<typeof authValidation.login>;

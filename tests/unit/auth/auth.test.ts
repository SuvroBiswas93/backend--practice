import app from "@/app";
import request from "supertest";

describe("Auth", () => {
    it("should be able to create a new user", async () => {
        const response = await request(app).post("/users").send({
            name: "John Doe",
            email: "<EMAIL>",
            password: "123456",
        });

        expect(response.status).toBe(201);
    });

    it("should not be able to create a new user with exists email", async () => {
        const response = await request(app).post("/users").send({
            name: "John Doe",
            email: "<EMAIL>",
            password: "123456",
        });
    });
});

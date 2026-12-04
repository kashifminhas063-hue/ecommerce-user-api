const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");

let testEmail;

beforeAll(async () => {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL
        )
    `);
});

afterAll(async () => {
    if (testEmail) {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testEmail]
        );
    }

    await pool.end();
});

describe("POST /users Integration Test", () => {
    test("should save user in PostgreSQL database", async () => {
        testEmail = `test${Date.now()}@example.com`;

        const userData = {
            name: "Test Student",
            email: testEmail,
            password: "test123456"
        };

        const response = await request(app)
            .post("/users")
            .send(userData);

        expect(response.status).toBe(201);
        expect(response.body.message).toBe("User registered successfully");

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testEmail]
        );

        expect(result.rows.length).toBe(1);
        expect(result.rows[0].name).toBe(userData.name);
        expect(result.rows[0].email).toBe(userData.email);
        expect(result.rows[0].password_hash).not.toBe(userData.password);
    });
});
